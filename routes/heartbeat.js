// Endpoint heartbeat
module.exports = function (router) {
    router.get('/heartbeat', (req, res) => {
        res.json({
            mensaje: 'I am alive!!'
        });
    });
};
