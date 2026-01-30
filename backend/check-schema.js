const db = require('./config/db');
const fs = require('fs');

async function check() {
    try {
        let output = '';
        const [tables] = await db.query('SHOW TABLES');
        output += 'Tables: ' + JSON.stringify(tables) + '\n';

        for (const table of tables) {
            const tableName = Object.values(table)[0];
            const [columns] = await db.query(`DESCRIBE ${tableName}`);
            output += `\nTable: ${tableName}\n`;
            output += columns.map(c => `${c.Field} (${c.Type})`).join(', ') + '\n';
        }
        fs.writeFileSync('schema_output.txt', output);
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

check();
