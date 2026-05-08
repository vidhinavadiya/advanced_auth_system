const { createClient } = require('redis');

const client = createClient();

client.on('error', (err) => 
console.log('redis error: ', err));

(async () => {
    await client.connect();
    console.log('redis connected');
})();

module.exports = client;