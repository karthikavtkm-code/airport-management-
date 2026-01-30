const db = require('./config/db');
async function checkLounge() {
    try {
        const [rows] = await db.query('DESCRIBE lounge');
        console.log(JSON.stringify(rows, null, 2));
        const [rows2] = await db.query('SELECT * FROM lounge LIMIT 1');
        console.log('Sample row:', JSON.stringify(rows2, null, 2));
    } catch (err) {
        console.error(err);
    } finally {
        process.exit();
    }
}
checkLounge();
