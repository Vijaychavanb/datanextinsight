const db = require('../config/database');

class Lead {
    // Create a new lead
    static async create(data) {
        const query = `
            INSERT INTO leads (
                name, email, phone, country_code, country,
                job_title, company, form_type, industry, service, message
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

        try {
            console.log('🔍 Executing INSERT query with data:', {
                name: data.name,
                email: data.email,
                phone: data.phone,
                country_code: data.country_code,
                country: data.country,
                form_type: data.form_type,
                message: data.message
            });

            const result = await db.query(query, [
                data.name,
                data.email,
                data.phone || '', // Empty string instead of null for NOT NULL field
                data.country_code || '', // Empty string instead of null for NOT NULL field
                data.country || '', // Empty string instead of null for NOT NULL field
                data.job_title || null,
                data.company || null,
                data.form_type || 'datanextinsight',
                data.industry || null,
                data.service || null,
                data.message
            ]);

            console.log('✅ INSERT result:', result);
            return { id: result[0].insertId || result.insertId, ...data };
        } catch (error) {
            console.error('❌ Database error creating lead:', error);
            console.error('Error code:', error.code);
            console.error('Error message:', error.message);
            console.error('Error sqlMessage:', error.sqlMessage);
            throw error;
        }
    }

    // Get all leads
    static async getAll(page = 1, limit = 10) {
        const offset = (page - 1) * limit;
        const query = `SELECT * FROM leads ORDER BY created_at DESC LIMIT ? OFFSET ?`;

        try {
            const leads = await db.query(query, [limit, offset]);
            return leads;
        } catch (error) {
            console.error('Error fetching leads:', error);
            throw error;
        }
    }

    // Get lead count
    static async getCount() {
        const query = `SELECT COUNT(*) as count FROM leads`;

        try {
            const result = await db.query(query);
            return result[0]?.count || 0;
        } catch (error) {
            console.error('Error getting lead count:', error);
            throw error;
        }
    }

    // Get lead by ID
    static async getById(id) {
        const query = `SELECT * FROM leads WHERE id = ?`;

        try {
            const result = await db.query(query, [id]);
            return result[0] || null;
        } catch (error) {
            console.error('Error fetching lead:', error);
            throw error;
        }
    }

    // Update lead (mark email as sent)
    static async updateMailStatus(id, isSent = true) {
        const query = `
            UPDATE leads
            SET is_mail_sent = ?, mailed_at = ?
            WHERE id = ?
        `;

        try {
            await db.query(query, [isSent ? 1 : 0, isSent ? new Date() : null, id]);
            return true;
        } catch (error) {
            console.error('Error updating lead:', error);
            throw error;
        }
    }
}

module.exports = Lead;
