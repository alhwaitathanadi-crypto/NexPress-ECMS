const fs = require('fs');
const path = require('path');
const glob = require('glob');

const entitiesDir = path.join(__dirname, 'src');
const entityFiles = glob.sync('**/*.entity.ts', { cwd: entitiesDir });

const entities = {};

entityFiles.forEach(file => {
  const content = fs.readFileSync(path.join(entitiesDir, file), 'utf8');
  const tableNameMatch = content.match(/@Entity\(['"](.+?)['"]\)/);
  if (tableNameMatch) {
    const tableName = tableNameMatch[1];
    const columns = [];
    
    // Simple regex for @Column, @PrimaryGeneratedColumn, @CreateDateColumn, @UpdateDateColumn
    const columnMatches = content.matchAll(/@(Column|PrimaryGeneratedColumn|CreateDateColumn|UpdateDateColumn)\s*\(([\s\S]*?)\)\s*\n\s*(\w+)/g);
    for (const match of columnMatches) {
      const decoratorArgs = match[2];
      const propertyName = match[3];
      
      let columnName = propertyName;
      const nameMatch = decoratorArgs.match(/name\s*:\s*['"](.+?)['"]/);
      if (nameMatch) {
        columnName = nameMatch[1];
      }
      
      columns.push({ property: propertyName, column: columnName });
    }
    
    // Also check for Joined columns
    const joinMatches = content.matchAll(/@JoinColumn\s*\(\{\s*name\s*:\s*['"](.+?)['"]\s*\}\)/g);
    for (const match of joinMatches) {
      const columnName = match[1];
      if (!columns.find(c => c.column === columnName)) {
        columns.push({ property: 'relation', column: columnName });
      }
    }

    entities[tableName] = columns;
  }
});

console.log(JSON.stringify(entities, null, 2));
