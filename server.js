const apiRoutes = require('./routes');
const express = require('express');

const app = express();
app.use(express.json());

// == API ===============================
app.use('/api', apiRoutes);

app.use((req, res) => {
    res.status(404).json({ error: 'Ruta no encontrada' });
});

// == Servidor ==========================
app.listen(3001, () => {
    console.log(`Servidor Express escuchando en puerto 3001`);
});
