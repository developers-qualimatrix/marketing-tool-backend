import { Response } from 'express';
import { Types } from 'mongoose';
import Page from '../../models/Page';
import { AuthRequest } from '../../middleware/auth.middleware';

/**
 * Generates a dynamic XML sitemap for a business's published landing pages.
 */
export const generateSitemap = async (req: AuthRequest, res: Response) => {
    const businessId = req.params.businessId as string;

    if (!businessId || !Types.ObjectId.isValid(businessId)) {
        return res.status(400).json({ message: 'Invalid business ID' });
    }

    try {
        const pages = await Page.find({ 
            businessId: new Types.ObjectId(businessId),
            status: 'PUBLISHED'
        });

        // Determine base URL (in production this should be the landing page domain)
        const host = req.get('host');
        const protocol = req.headers['x-forwarded-proto'] || req.protocol;
        const baseUrl = `${protocol}://${host}/p`; // Assuming published pages live under /p/:slug

        let xml = `<?xml version="1.0" encoding="UTF-8"?>\n`;
        xml += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;

        // Add root business page if applicable
        xml += `  <url>\n`;
        xml += `    <loc>${baseUrl}</loc>\n`;
        xml += `    <changefreq>daily</changefreq>\n`;
        xml += `    <priority>1.0</priority>\n`;
        xml += `  </url>\n`;

        // Add each published page
        pages.forEach(page => {
            xml += `  <url>\n`;
            xml += `    <loc>${baseUrl}/${page.slug}</loc>\n`;
            xml += `    <lastmod>${page.updatedAt.toISOString().split('T')[0]}</lastmod>\n`;
            xml += `    <changefreq>weekly</changefreq>\n`;
            xml += `    <priority>0.8</priority>\n`;
            xml += `  </url>\n`;
        });

        xml += `</urlset>`;

        res.header('Content-Type', 'application/xml');
        res.send(xml);
    } catch (error: any) {
        res.status(500).json({ message: 'Error generating sitemap', error: error.message });
    }
};
