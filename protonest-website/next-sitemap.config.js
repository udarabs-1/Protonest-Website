// next-sitemap.config.js
module.exports = {
    siteUrl: 'https://protonest.co',
    generateRobotsTxt: true,
    exclude: [
        '/server-sitemap.xml',
        '/incomplete/*',  // Exclude all incomplete pages from sitemap
        '/dashboard',
        '/dashboard/*',
        '/down',
        '/forgot-password',
        '/reset-password',
        '/signin',
        '/signup',
        '/submit-cv',
        '/unsubscribe',
        '/careers/opengraph-image.jpg',
        '/industries/access-control',  // Added via additionalPaths with custom priority/changefreq
        '/resources/news/preview/*',  // Editors' draft previews
        '/blog',  // Served at /resources/blog (see next.config.ts); added below
        '/portfolio',  // Served at /resources/portfolio; added below
    ],
    additionalPaths: async () => [
        {
            loc: 'https://protonest.co/industries/access-control',
            changefreq: 'monthly',
            priority: 0.9,
        },
        { loc: 'https://protonest.co/resources/blog', changefreq: 'weekly', priority: 0.8 },
        { loc: 'https://protonest.co/resources/portfolio', changefreq: 'monthly', priority: 0.8 },
    ],
    robotsTxtOptions: {
        // Blog posts, portfolio and news from the CMS (src/app/server-sitemap.xml/route.ts)
        additionalSitemaps: ['https://protonest.co/server-sitemap.xml'],
        policies: [
            { userAgent: '*', allow: '/' },
            { userAgent: '*', disallow: '/private/' },
            { userAgent: '*', disallow: '/incomplete/*' }, // Block search engines
            { userAgent: '*', disallow: '/resources/news/preview/' }, // Editors' draft previews
        ],
    },
};
