import { Request, Response } from 'express';
import Page from '../../models/Page';
import Business from '../../models/Business';

/**
 * Renders a public landing page with Google Analytics tracking.
 */
export const renderPublicPage = async (req: Request, res: Response) => {
    const { businessId, slug } = req.params;

    try {
        const [page, business] = await Promise.all([
            Page.findOne({ businessId, slug, status: 'PUBLISHED' }),
            Business.findById(businessId)
        ]);

        if (!page || !business) {
            return res.status(404).send('<h1>404 Page Not Found</h1><p>The marketing campaign you are looking for does not exist or is not yet published.</p>');
        }

        const gaId = business.settings?.googleAnalyticsId;
        const gaScript = gaId ? `
            <!-- Google tag (gtag.js) -->
            <script async src="https://www.googletagmanager.com/gtag/js?id=${gaId}"></script>
            <script>
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${gaId}');
            </script>
        ` : '';

        // Simple high-fidelity HTML shell
        const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${page.title}</title>
    ${gaScript}
    <style>
        :root { --primary: #3b82f6; --font-sans: 'Inter', system-ui, -apple-system, sans-serif; }
        body { font-family: var(--font-sans); line-height: 1.6; color: #1f2937; margin: 0; padding: 0; background: #fff; }
        .container { max-width: 800px; mx-auto: auto; margin: 0 auto; padding: 4rem 1.5rem; }
        h1 { font-size: 3rem; font-weight: 800; tracking-tight: -0.025em; margin-bottom: 2rem; color: #111827; }
        .content { font-size: 1.125rem; }
        img { max-width: 100%; height: auto; border-radius: 1rem; }
        .footer { margin-top: 4rem; padding-top: 2rem; border-top: 1px solid #e5e7eb; font-size: 0.875rem; color: #6b7280; text-align: center; }
    </style>
</head>
<body>
    <div class="container">
        <h1>${page.title}</h1>
        <div class="content">
            ${page.content}
        </div>
        <div class="footer">
            Proudly published with Qualimatrix Marketing Hub
        </div>
    </div>
</body>
</html>
        `;

        res.send(html);
    } catch (error: any) {
        res.status(500).send('<h1>Server Error</h1><p>We encountered an error while rendering this page.</p>');
    }
};
