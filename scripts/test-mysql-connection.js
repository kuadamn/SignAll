const mysql = require('mysql2/promise');

async function testMySQLConnection() {
  let connection;
  
  try {
    console.log('Testing MySQL connection without password...');
    
    // Try without password first
    connection = await mysql.createConnection({
      host: 'localhost',
      port: 3306,
      user: 'root',
      password: '', // Empty password
      database: 'signall_db'
    });
    
    console.log('✅ Connected to MySQL without password');
    
    // Test query
    const [rows] = await connection.query('SELECT COUNT(*) as count FROM users');
    console.log('✅ Query successful. User count:', rows[0].count);
    
  } catch (error) {
    console.error('❌ Connection without password failed:', error.message);
    
    try {
      console.log('Trying with password "admin"...');
      connection = await mysql.createConnection({
        host: 'localhost',
        port: 3306,
        user: 'root',
        password: 'admin',
        database: 'signall_db'
      });
      
      console.log('✅ Connected to MySQL with password "admin"');
      
      // Test query
      const [rows] = await connection.query('SELECT COUNT(*) as count FROM users');
      console.log('✅ Query successful. User count:', rows[0].count);
      
    } catch (error2) {
      console.error('❌ Connection with password "admin" failed:', error2.message);
      
      try {
        console.log('Trying with password "root"...');
        connection = await mysql.createConnection({
          host: 'localhost',
          port: 3306,
          user: 'root',
          password: 'root',
          database: 'signall_db'
        });
        
        console.log('✅ Connected to MySQL with password "root"');
        
        // Test query
        const [rows] = await connection.query('SELECT COUNT(*) as count FROM users');
        console.log('✅ Query successful. User count:', rows[0].count);
        
      } catch (error3) {
        console.error('❌ Connection with password "root" failed:', error3.message);
        console.log('All connection attempts failed. Please check MySQL configuration.');
      }
    }
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

testMySQLConnection();


