const axios = require('axios');
const FormData = require('form-data');

const uploadImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file provided' });
    }

    const accountId = process.env.CLOUDFLARE_ACCOUNT_ID
    const apiToken = process.env.CLOUDFLARE_API_TOKEN

    if (!accountId || !apiToken) {
      return res.status(500).json({ message: 'Cloudflare credentials not configured' });
    }

    const form = new FormData();
    form.append('file', req.file.buffer, {
      filename: req.file.originalname,
      contentType: req.file.mimetype,
    });

    const { data } = await axios.post(
      `https://api.cloudflare.com/client/v4/accounts/${accountId}/images/v1`,
      form,
      {
        headers: {
          Authorization: `Bearer ${apiToken}`,
          ...form.getHeaders(),
        },
      }
    );

    if (!data.success) {
      return res.status(500).json({ message: 'Cloudflare upload failed', errors: data.errors });
    }

    const variants = data.result.variants;
    const url = variants.find(v => v.endsWith('/public')) ?? variants[0];

    res.json({ url, id: data.result.id });
  } catch (err) {
    const message = err.response?.data?.errors?.[0]?.message ?? err.message;
    res.status(500).json({ message });
  }
};

module.exports = { uploadImage };
