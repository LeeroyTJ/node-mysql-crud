const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const { pool, testConnection } = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
    origin: ["http://127.0.0.1:5500", "http://localhost:3000", "http://localhost:5500"],
    credentials: true
}));
app.use(express.json());

// Serve frontend files - FIXED PATH
app.use(express.static(path.join(__dirname, '../frontend')));

// Test database connection on startup
testConnection().then(success => {
    if (success) {
        console.log('✅ Database connection verified');
    } else {
        console.log('❌ Database connection failed');
    }
});

// Routes
app.get('/api/notices', async (req, res) => {
    try {
        const [rows] = await pool.execute(`
            SELECT * FROM notices 
            ORDER BY event_date ASC, event_time ASC
        `);
        
        console.log(' GET /api/notices - Returning', rows.length, 'events');
        res.json({ 
            success: true, 
            data: rows,
            count: rows.length 
        });
    } catch (error) {
        console.error(' Error fetching events:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Failed to fetch events',
            error: error.message 
        });
    }
});

app.get('/api/notices/:id', async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        const [rows] = await pool.execute(
            'SELECT * FROM notices WHERE id = ?', 
            [id]
        );
        
        if (rows.length === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'Event not found' 
            });
        }
        
        console.log(' GET /api/notices/' + id);
        res.json({ success: true, data: rows[0] });
    } catch (error) {
        console.error(' Error fetching event:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Failed to fetch event',
            error: error.message 
        });
    }
});

app.post('/api/notices', async (req, res) => {
    try {
        const { 
            event_title, 
            event_description, 
            event_date, 
            event_time, 
            event_venue, 
            event_category 
        } = req.body;

        // Validation
        if (!event_title || !event_date || !event_time || !event_venue || !event_category) {
            return res.status(400).json({ 
                success: false, 
                message: 'Missing required fields' 
            });
        }

        const [result] = await pool.execute(
            `INSERT INTO notices 
             (event_title, event_description, event_date, event_time, event_venue, event_category) 
             VALUES (?, ?, ?, ?, ?, ?)`,
            [event_title, event_description, event_date, event_time, event_venue, event_category]
        );

        // Fetch the newly created event
        const [newEvent] = await pool.execute(
            'SELECT * FROM notices WHERE id = ?',
            [result.insertId]
        );

        console.log(' POST /api/notices - Created event ID:', result.insertId);
        res.status(201).json({ 
            success: true, 
            data: newEvent[0],
            message: 'Event created successfully'
        });
    } catch (error) {
        console.error(' Error creating event:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Failed to create event',
            error: error.message 
        });
    }
});

app.put('/api/notices/:id', async (req, res) => {
    try {
        const id = parseInt(req.params.id);
        const { 
            event_title, 
            event_description, 
            event_date, 
            event_time, 
            event_venue, 
            event_category 
        } = req.body;

        // Check if event exists
        const [existing] = await pool.execute(
            'SELECT id FROM notices WHERE id = ?', 
            [id]
        );
        
        if (existing.length === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'Event not found' 
            });
        }

        await pool.execute(
            `UPDATE notices 
             SET event_title = ?, event_description = ?, event_date = ?, 
                 event_time = ?, event_venue = ?, event_category = ?
             WHERE id = ?`,
            [event_title, event_description, event_date, event_time, 
             event_venue, event_category, id]
        );

        // Fetch updated event
        const [updatedEvent] = await pool.execute(
            'SELECT * FROM notices WHERE id = ?',
            [id]
        );

        console.log(' PUT /api/notices/' + id + ' - Updated event');
        res.json({ 
            success: true, 
            data: updatedEvent[0],
            message: 'Event updated successfully'
        });
    } catch (error) {
        console.error(' Error updating event:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Failed to update event',
            error: error.message 
        });
    }
});

app.delete('/api/notices/:id', async (req, res) => {
    try {
        const id = parseInt(req.params.id);

        // Check if event exists
        const [existing] = await pool.execute(
            'SELECT id FROM notices WHERE id = ?', 
            [id]
        );
        
        if (existing.length === 0) {
            return res.status(404).json({ 
                success: false, 
                message: 'Event not found' 
            });
        }

        await pool.execute('DELETE FROM notices WHERE id = ?', [id]);

        console.log(' DELETE /api/notices/' + id + ' - Deleted event');
        res.json({ 
            success: true, 
            message: 'Event deleted successfully' 
        });
    } catch (error) {
        console.error(' Error deleting event:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Failed to delete event',
            error: error.message 
        });
    }
});

// Health check with database connection test
app.get('/api/health', async (req, res) => {
    try {
        const [rows] = await pool.execute('SELECT COUNT(*) as count FROM notices');
        const eventCount = rows[0].count;
        
        res.json({ 
            success: true, 
            message: 'Server and database are running!',
            timestamp: new Date().toISOString(),
            events_count: eventCount,
            database: 'connected'
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            message: 'Server running but database connection failed',
            error: error.message 
        });
    }
});

// Serve frontend
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// Handle 404
app.use('*', (req, res) => {
    res.status(404).json({ success: false, message: 'Route not found' });
});

// Error handling middleware
app.use((error, req, res, next) => {
    console.error('Unhandled error:', error);
    res.status(500).json({ 
        success: false, 
        message: 'Internal server error',
        error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
    });
});

// Start server
app.listen(PORT, () => {
    console.log('🚀 Server running on http://localhost:' + PORT);
    console.log('📊 API endpoints available at http://localhost:' + PORT + '/api');
    console.log('🌐 Frontend served from ../frontend');
});