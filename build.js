#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// Configuration
const CONFIG = {
    configPath: './build.config.js',
    sectionsDir: './htm-sections',
    widgetsDir: './htm-sections/widget'
};

/**
 * Reads and loads the build configuration
 */
function loadBuildConfig() {
    try {
        const configPath = path.resolve(CONFIG.configPath);
        delete require.cache[configPath]; // Clear cache for fresh load
        const config = require(configPath);
        return config;
    } catch (error) {
        console.error('❌ Error reading build.config.js:', error.message);
        process.exit(1);
    }
}

/**
 * Removes duplicated document-level tags from section HTML
 */
function sanitizeSectionContent(content) {
    const patterns = [
        /<meta[^>]*charset[^>]*>/gi,
        /<meta[^>]*name\s*=\s*['"]viewport['"][^>]*>/gi,
        /<title>[\s\S]*?<\/title>/gi,
        /\s+lang\s*=\s*['"][^'"<>]+['"]/gi,
        /<\/body>\s*/gi,
        /<\/html>\s*/gi
    ];

    return patterns.reduce((result, regex) => result.replace(regex, ''), content);
}

/**
 * Extracts external head assets (scripts with src, link tags) and removes them from content
 */
function extractHeadAssets(content) {
    const assets = { scripts: [], links: [] };
    let sanitized = content;

    const scriptRegex = /<script\b[^>]*src\s*=\s*['"][^'"<>]+['"][^>]*>\s*<\/script>/gi;
    sanitized = sanitized.replace(scriptRegex, match => {
        const trimmed = match.trim();
        assets.scripts.push(trimmed);
        return '';
    });

    const linkRegex = /<link\b[^>]*>/gi;
    sanitized = sanitized.replace(linkRegex, match => {
        const trimmed = match.trim();
        assets.links.push(trimmed);
        return '';
    });

    return { sanitized, assets };
}

/**
 * Generates an ID from a filename (removes extension and special chars)
 */
function generateIdFromFilename(filename) {
    return filename
        .replace(/\.[^.]+$/, '') // Remove extension
        .replace(/[^a-z0-9_-]/gi, '-') // Replace special chars with hyphens
        .toLowerCase();
}

/**
 * Adds an ID to the first element in the content (usually <section>)
 */
function addIdToSection(content, sectionId) {
    // Match the first opening tag (section, div, header, etc.)
    // Use a more flexible regex that looks past whitespace and comments
    const tagRegex = /<(section|div|header|main|article|aside|nav|footer)\b([^>]*)(>)/i;
    const match = content.match(tagRegex);
    
    if (!match) {
        return content; // No suitable tag found, return as-is
    }
    
    const [fullMatch, tagName, attributes, closeBracket] = match;
    
    // Check if ID already exists
    if (/\bid\s*=\s*["'][^"']*["']/i.test(attributes)) {
        return content; // Already has an ID, don't override
    }
    
    // Add the ID attribute
    const newTag = `<${tagName} id="${sectionId}"${attributes}${closeBracket}`;
    return content.replace(tagRegex, newTag);
}

/**
 * Reads a section file from the htm-sections directory
 */
function loadSectionFile(filename) {
    const filePath = path.join(CONFIG.sectionsDir, filename);
    
    try {
        if (!fs.existsSync(filePath)) {
            console.warn(`⚠️  Warning: Section file not found: ${filename}`);
            return {
                content: `<!-- Section file not found: ${filename} -->`,
                assets: { scripts: [], links: [] }
            };
        }
        
        const rawContent = fs.readFileSync(filePath, 'utf8');
        const { sanitized: withoutHeadAssets, assets } = extractHeadAssets(rawContent);
        let content = sanitizeSectionContent(withoutHeadAssets);
        
        // Generate ID from filename and add it to the section
        const sectionId = generateIdFromFilename(filename);
        content = addIdToSection(content, sectionId);
        
        console.log(`✅ Loaded section: ${filename} (id: ${sectionId})`);
        return { content, assets };
    } catch (error) {
        console.error(`❌ Error reading section file ${filename}:`, error.message);
        return {
            content: `<!-- Error loading section: ${filename} -->`,
            assets: { scripts: [], links: [] }
        };
    }
}

/**
 * Generates the complete HTML document
 */
function buildHtml(sectionsContent, headAssets = { links: [], scripts: [] }, widgetScripts = [], config) {
    const { links, scripts } = headAssets;
    const title = config.output?.title || 'Landing Page';

    const formattedLinks = links.map(tag => `    ${tag}`).join('\n');
    const formattedScripts = scripts.map(tag => `    ${tag}`).join('\n');
    const headExtras = [formattedLinks, formattedScripts].filter(Boolean).join('\n');
    const headBlock = headExtras ? `\n${headExtras}\n` : '\n';

    // Widget scripts go at the end of body
    const widgetScriptTags = widgetScripts
        .map(src => `    <script src="${src}"></script>`)
        .join('\n');
    const widgetBlock = widgetScriptTags ? `\n${widgetScriptTags}\n` : '';

    return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>${headBlock}</head>
<body>
${sectionsContent}${widgetBlock}</body>
</html>`;
}

/**
 * Main build function
 */
function build() {
    console.log('🚀 Starting build process...');
    
    // Load configuration
    const config = loadBuildConfig();
    
    if (!config.sections || !Array.isArray(config.sections)) {
        console.error('❌ Error: build.config.js must export a "sections" array');
        process.exit(1);
    }
    
    console.log(`📋 Found ${config.sections.length} sections to build`);
    
    // Load and combine all sections
    const uniqueScripts = [];
    const uniqueLinks = [];
    const seenScripts = new Set();
    const seenLinks = new Set();

    const sectionsContent = config.sections
        .map(filename => {
            const { content, assets } = loadSectionFile(filename);

            assets.links.forEach(tag => {
                if (!seenLinks.has(tag)) {
                    seenLinks.add(tag);
                    uniqueLinks.push(tag);
                }
            });

            assets.scripts.forEach(tag => {
                if (!seenScripts.has(tag)) {
                    seenScripts.add(tag);
                    uniqueScripts.push(tag);
                }
            });

            return `\n<!-- START: ${filename} -->\n${content}\n<!-- END: ${filename} -->\n`;
        })
        .join('\n');
    
    // Process widgets
    const widgetPaths = [];
    if (config.widgets && Array.isArray(config.widgets)) {
        console.log(`🔌 Found ${config.widgets.length} widgets to include`);
        config.widgets.forEach(widgetFile => {
            const widgetPath = path.join(CONFIG.widgetsDir, widgetFile);
            if (fs.existsSync(widgetPath)) {
                // Store relative path for script tag
                widgetPaths.push(`htm-sections/widget/${widgetFile}`);
                console.log(`✅ Widget included: ${widgetFile}`);
            } else {
                console.warn(`⚠️  Warning: Widget file not found: ${widgetFile}`);
            }
        });
    }
    
    // Generate final HTML
    const finalHtml = buildHtml(sectionsContent, { links: uniqueLinks, scripts: uniqueScripts }, widgetPaths, config);
    
    // Determine output path
    const outputPath = config.output?.file || 'index.html';
    
    // Write to output file
    try {
        fs.writeFileSync(outputPath, finalHtml, 'utf8');
        console.log(`✅ Build completed successfully!`);
        console.log(`📄 Output written to: ${outputPath}`);
        console.log(`📊 Total file size: ${(finalHtml.length / 1024).toFixed(2)} KB`);
    } catch (error) {
        console.error('❌ Error writing output file:', error.message);
        process.exit(1);
    }
}

// Run the build
if (require.main === module) {
    build();
}

module.exports = { build, loadBuildConfig, loadSectionFile, buildHtml, sanitizeSectionContent, extractHeadAssets, generateIdFromFilename, addIdToSection };