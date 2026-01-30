const db = require('./config/db');
const fs = require('fs');
async function dumpLounge() {
    try {
        const [rows] = await db.query('DESCRIBE lounge');
        fs.writeFileSync('lounge_schema.json', JSON.stringify(rows, null, 2));
        console.log('Dumped lounge schema');
    } catch (e) {
        console.error(e);
    } finally {
        process.exit();
    }
}
dumpLounge();
