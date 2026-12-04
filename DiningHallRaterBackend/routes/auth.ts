import express from 'express';
import argon2 from 'argon2';
import jwt from 'jsonwebtoken';
import pool from '../config/db.ts';
import { verifyUser } from '../middleware/auth.ts';
import { rateLimit } from 'express-rate-limit';

const router = express.Router();

const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 30 * 24 * 60 * 60 * 1000 // Cookies expire after 30 days
}

// A token is signed with a user's id and our JWT secret
const generateToken = (user_id) => {
    return jwt.sign({user_id}, process.env.JWT_SECRET, {
        expiresIn: '30d'
    });
}

// Using the express' rate-limit package to limit the number of login attempts
// Reads as: 5 maximum login attempts in one hour (in ms). Successful requests will not increment the failed counter, and a message is provided after maximum attempts are taken.
const loginLimiter = rateLimit({
    max: 5,
    windowMs: 60 * 60 * 1000,
    skipSuccessfulRequests: true,
    message: 'Too many login attempts. Please try again in twenty-four hours.',
    handler: (req, res, next, options) => {
    res.status(options.statusCode || 429).json({
      status: 'fail',
      message: options.message
    });
  }
});

// Sign up
router.post('/signup', async (req, res) => {
    const {name, email, password} = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({message: 'Please provide all required fields.'});
    }

    if (name.includes(' ')) {
         return res.status(422).json({message: 'Username should not have any spaces.'});
    }
    
    if (name.length < 3 || name.length > 24) {
        return res.status(422).json({message: 'Username should have between 3 and 24 non-space characters.'});
    }

    if (password.length < 6 || password.length > 50) {
        return res.status(422).json({message: 'Password should have between 6 and 50 characters.'});
    }

    // Check if email exists
    const userEmailExists = await pool.query('SELECT * FROM users WHERE email = $1', [email]);

    if (userEmailExists.rows.length > 0) {
        return res.status(400).json({message: 'User already exists. Did you mean to sign in?'});
    }

    // Check if name exists (must be unique)
    const userNameExists = await pool.query('SELECT * FROM users WHERE name = $1', [name]);

    if (userNameExists.rows.length > 0) {
        return res.status(400).json({message: 'Username is taken.'});
    }

    const hashedPassword : string = await argon2.hash(password, {
        type: argon2.argon2id,
        memoryCost: 65536,
        timeCost: 3,
        parallelism: 4,
    });

    const newUser = await pool.query('INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING user_id, name, email',
        [name, email, hashedPassword]
    );
    const token = generateToken(newUser.rows[0].user_id);


    res.cookie('token', token, cookieOptions);

    res.status(201).json({user: newUser.rows[0]})
})

// Login
router.post('/signin', loginLimiter, async (req, res) => {
    const {email, password} = req.body;
    if (!email || !password) {
        return res.status(400).json({message: "Please provide all required fields."});
    }

    const user = await pool.query('SELECT * FROM users WHERE email = $1', [email]);

    if (user.rows.length === 0) {
        return res.status(400).json({message: 'Invalid credentials.'})
    }

    const userData = user.rows[0];
    const matchingPassword = await argon2.verify(userData.password, password);
    if (!matchingPassword) {
        return res.status(400).json({message: 'Invalid credentials.'});
    }

    const token = generateToken(userData.user_id);
    res.cookie('token', token, cookieOptions);
    res.status(200).json({user: {user_id: userData.user_id, name: userData.name, email: userData.email}});
})

// Return info of the logged in user from protected middleware
router.get('/me', verifyUser, async (req, res) => {
    res.status(200).json({ user: req.user});
})

// Logout
router.post('/signout', (req, res) => {
    // Effectively delete the user's cookie (replaces token string with an empty string, and sets maximum age of the cookie to 1 ms)
    res.cookie('token', '', {...cookieOptions, maxAge: 1});
    res.status(200).json({message: 'Logged out successfully'});
})

// Delete a user's own account
router.delete('/user', verifyUser, async (req, res) => {
    // Pull out the id of the user to be deleted
    const verifiedUser = req.user;

    const accountDeletion = await pool.query('DELETE FROM users WHERE user_id = $1 RETURNING *', [verifiedUser.user_id]);

    if (accountDeletion.rows.length === 0) {
        return res.status(404).json({message: 'User not found.'});
    }

    res.cookie('token', '', {...cookieOptions, maxAge: 1});
    return res.status(200).json({message: 'Deleted account successfully.'});
})

// Get reviews
router.get('/reviews', async (req, res) => {
    try {
        let page = parseInt(req?.query?.page) || 1;
        let perPage = parseInt(req?.query?.perPage) || 10;
        let rating = parseInt(req?.query?.rating) || null;
        const locationId = parseInt(req?.query?.locationId) || null;

        if (perPage > 10000) {
            perPage = 10000;
        }
        if (perPage < 0) {
            perPage = 10;
        }
        if (page < 1) {
            page = 1;
        }

        const offset = ((page - 1) * perPage);
        let paramsList = [];
        let query = `
            SELECT reviews.*, users.name AS poster_name, locations.name AS location_name
            FROM reviews
            JOIN users ON reviews.poster_id = users.user_id
            JOIN locations ON reviews.location_id = locations.location_id
        `;
 
        const filterConditions = [];
        if (locationId != null) {
            paramsList.push(locationId);
            filterConditions.push(`reviews.location_id = $${paramsList.length}`);
        }

        if (rating != null) {
            paramsList.push(rating);
            filterConditions.push(`reviews.rating = $${paramsList.length}`);
        }

        // Join together WHERE conditions that were specified, if any
        if (filterConditions.length > 0) {
            query += ` WHERE ${filterConditions.join(' AND ')}`
        }

        if (rating != null) {
            paramsList.push(rating);
            filterConditions.push(`reviews.rating = $${paramsList.length}`);
        }
        
        // Join together WHERE conditions that were specified, if any
        if (filterConditions.length > 0) {
            query += ` WHERE ${filterConditions.join(' AND ')}`
        }   
          
        paramsList.push(perPage, offset);
        query += ` ORDER BY reviews.created_at DESC LIMIT $${paramsList.length - 1} OFFSET $${paramsList.length}`;

            const selectedReviews = await pool.query(query, paramsList);
        return res.status(200).json({page: page, perPage: perPage, reviews: selectedReviews.rows});
    } catch (reviewsError) {
        return res.status(500).json({message: 'Failed to fetch reviews.'});
    }
})

// Post review
router.post('/reviews', verifyUser, async (req, res) => {
    try {
        const {rating, textContent, locationId} = req.body;
        const verifiedUser = req.user;

        if (!rating) {
            return res.status(400).json({message: 'Missing required rating.'});
        }
        if (!locationId) {
            return res.status(400).json({message: 'Missing required location id.'});
        }
        if (textContent && textContent.length > 500) {
            return res.status(400).json({message: 'Text content must be 500 characters or less.'});
        }
        
        const newReview = await pool.query('INSERT INTO reviews (rating, text_content, location_id, poster_id) VALUES ($1, $2, $3, $4) RETURNING location_id, rating, text_content, poster_id',
            [rating, textContent, locationId, verifiedUser.user_id]
        );
        return res.status(200).json({newReview: newReview.rows[0]});
    } catch (reviewsError) {
        return res.status(500).json({message: 'Failed to post review.'});
    }
})

// (Author: Andre Bayucan) To update the number of review ratings and sum of all ratings for each location when a review is updated or deleted, I used the following prompt to create a trigger function in the database.
// [GenAI Use] Prompt: “I am developing a database table to store dining hall locations, and there is also a table for reviews. Users post reviews for specific dining halls, and a review is linked to its corresponding location with a location_id foreign key. Reviews have a column for a rating from 1-5. In the locations table, there are columns to track num_ratings (the number of ratings per location) and sum_ratings (the sum of all ratings for that location). How would an SQL query creating a function to update these counts look like when the reviews table changes, and what would be the query to link this function to a trigger for the reviews table?”
// [GenAI Use] LLM Response Start
/*  
CREATE OR REPLACE FUNCTION update_location_ratings()
RETURNS TRIGGER AS $$
BEGIN
    -- Handle new review inserted
    IF (TG_OP = 'INSERT') THEN
        UPDATE locations
        SET 
            num_ratings = num_ratings + 1,
            sum_ratings = sum_ratings + NEW.rating
        WHERE id = NEW.location_id;
        RETURN NEW;

    -- Handle existing review updated
    ELSIF (TG_OP = 'UPDATE') THEN
        -- If the review stayed on the same location, apply the rating difference
        IF (OLD.location_id = NEW.location_id) THEN
            UPDATE locations
            SET sum_ratings = sum_ratings + (NEW.rating - OLD.rating)
            WHERE id = NEW.location_id;
        -- If the review moved to a different location, decrement old and increment new
        ELSE
            UPDATE locations
            SET 
                num_ratings = num_ratings - 1,
                sum_ratings = sum_ratings - OLD.rating
            WHERE id = OLD.location_id;

            UPDATE locations
            SET 
                num_ratings = num_ratings + 1,
                sum_ratings = sum_ratings + NEW.rating
            WHERE id = NEW.location_id;
        END IF;
        RETURN NEW;

    -- Handle review deleted
    ELSIF (TG_OP = 'DELETE') THEN
        UPDATE locations
        SET 
            num_ratings = num_ratings - 1,
            sum_ratings = sum_ratings - OLD.rating
        WHERE id = OLD.location_id;
        RETURN OLD;
    END IF;

    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER reviews_rating_sync_trigger
AFTER INSERT OR UPDATE OF rating, location_id OR DELETE
ON reviews
FOR EACH ROW
EXECUTE FUNCTION update_location_ratings();
*/
// [GenAI Use] LLM Response End
// [GenAI Use] Reflection: Reflecting on this, I should have specified that our system would allow not edits, so we only needed to handle POST and DELETE requests. The code looks correct otherwise, so I trimmed the update part, renamed some of the function and variable names, and tried typing out the entire query on my own to get a feel for how creating such functions works. Through this process, I have come to realize just how human-readable SQL is, and I understand that “NEW” and “OLD” are useful keywords that can be used to access data before and after a specified operation. Since I want to get more into backend development, I would like to practice creating queries like this on my own in the future.


// Delete a user's own review
router.delete('/reviews/:review_id', verifyUser, async (req, res) => {
    try {
        const {review_id} = req.params;
        const verifiedUser = req.user;

        if (!review_id) {
            return res.status(400).json({message: 'Missing required review id.'});
        }
       
        const reviewDeletion = await pool.query('DELETE FROM reviews WHERE poster_id = $1 AND review_id = $2 RETURNING *', [verifiedUser.user_id, review_id]);
        if (reviewDeletion.rows.length === 0) {
            return res.status(404).json({message: 'Could not find that review.'});
        }

        return res.status(200).json({message: "Deleted review successfully."});
    } catch (reviewsDeletionError) {
        return res.status(500).json({message: 'Failed to delete review.'});
    }
})

// Get locations
router.get('/locations', async (req, res) => {
    try {
        const locationId = parseInt(req?.query?.id) || null;
        let paramsList = [];

        let query = 'SELECT * FROM locations';
        if (locationId != null) {
            query += ' WHERE location_id = $1';
            paramsList.push(locationId);
        }
       
        const selectedLocations = await pool.query(query, paramsList);
        return res.status(200).json({locations: selectedLocations.rows});
    } catch (reviewsError) {
        return res.status(500).json({message: 'Failed to fetch locations.'});
    }
})

router.get('/health', (_req, res) => res.sendStatus(200));

export default router;