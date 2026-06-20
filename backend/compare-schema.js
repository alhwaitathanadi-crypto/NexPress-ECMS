const fs = require('fs');

const dbSchema = JSON.parse(fs.readFileSync('full_db_schema.json', 'utf8'));
const entities = JSON.parse(fs.readFileSync('entity_columns.json', 'utf8'));

const mismatches = {};

for (const tableName in entities) {
  const entityColumns = entities[tableName];
  const dbTable = dbSchema[tableName];
  
  if (!dbTable) {
    mismatches[tableName] = { missingTable: true };
    continue;
  }
  
  const missingColumns = [];
  entityColumns.forEach(ec => {
    if (!dbTable.find(dbc => dbc.name === ec.column)) {
      missingColumns.push(ec.column);
    }
  });
  
  if (missingColumns.length > 0) {
    mismatches[tableName] = { missingColumns };
  }
}

console.log(JSON.stringify(mismatches, null, 2));
