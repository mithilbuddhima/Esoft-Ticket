const express = require('express');
const cors = require('cors');
const mssql = require('mssql');

// Create an instance of express app
const app = express();
const port = 3000;

// Enable CORS for all origins (or restrict to specific origin if needed)
app.use(cors({
  origin: 'http://127.0.0.1:5500',  // Frontend URL (can also use localhost:5500)
  methods: ['GET', 'POST'],         // Allowed methods
  allowedHeaders: ['Content-Type', 'Authorization'], // Allowed headers
}));

// Middleware to parse JSON and form data
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// SQL Server connection configuration
const dbConfig = {
  user: 'esoftcricket2025_DB',         // Your SQL Server username
  password: 'Ev@3t9E.9Z5xDdE',        // Your SQL Server password
  server: 'sql.bsite.net\\MSSQL2016',  // SQL Server instance (using \\ for instance name)
  database: 'esoftcricket2025_DB',    // Your database name
  options: {
    encrypt: true,                     // Set to 'true' if your server requires SSL encryption
    trustServerCertificate: true,      // Trust self-signed certificates if needed
    port: 1433,                        // Default port for SQL Server
  },
};

// Connect to SQL Server
mssql.connect(dbConfig, (err) => {
  if (err) {
    console.error('Database connection failed:', err);
  } else {
    console.log('Connected to SQL Server');
  }
});

// Example route for testing
app.get('/', (req, res) => {
  res.send('Server is running!');
});

// Route to verify ticket based on unique code
app.get('/verify-ticket', (req, res) => {
  const { unique_code } = req.query; // Get the unique code from the query parameters

  if (!unique_code) {
    return res.status(400).send('Missing unique_code');
  }

  const request = new mssql.Request();
  request.input('unique_code', mssql.VarChar, unique_code);

  // Query to fetch ticket details based on unique code
  request.query(`
    SELECT * FROM Tickets WHERE unique_code = @unique_code
  `, (err, result) => {
    if (err) {
      console.error('Error fetching ticket:', err);
      res.status(500).send('Server error');
    } else {
      if (result.recordset.length > 0) {
        // If ticket is found, send the ticket details as a response
        res.json(result.recordset[0]);
      } else {
        res.status(404).send('Ticket not found');
      }
    }
  });
});

// Start the backend server
app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});