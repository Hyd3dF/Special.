export const vercelAdapter = (handler) => async (req, res) => {
    const event = {
        path: req.url,
        httpMethod: req.method,
        headers: req.headers,
        queryStringParameters: req.query,
        body: typeof req.body === 'string' ? req.body : JSON.stringify(req.body || {}),
        isBase64Encoded: false,
    };

    const context = {}; // minimal context

    try {
        const result = await handler(event, context);

        // Handle headers
        if (result.headers) {
            Object.entries(result.headers).forEach(([key, value]) => {
                res.setHeader(key, value);
            });
        }

        res.status(result.statusCode || 200).send(result.body);
    } catch (error) {
        console.error('Adapter Error:', error);
        res.status(500).json({ error: 'Internal Server Error' });
    }
};
