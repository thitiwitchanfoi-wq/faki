# Hello World Static Website

## Overview

This is a simple, single-page static website that displays a "Hello World" message in both English and Thai. The project consists of a single HTML file with embedded CSS styling, featuring a modern gradient background and animated text presentation. It's designed as a minimal demonstration or starter template with no backend functionality, database, or external dependencies.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Technology Stack:**
- Pure HTML5 with embedded CSS
- No JavaScript frameworks or libraries
- No build process or compilation required

**Design Decisions:**
- **Single-file architecture**: All HTML and CSS are contained in one `index.html` file for maximum simplicity and portability
- **Embedded styles**: CSS is included within `<style>` tags rather than external stylesheets, eliminating the need for additional file requests
- **Responsive design**: Uses flexbox for centering and `min-height: 100vh` to ensure full viewport coverage on all screen sizes
- **Modern styling approach**: Implements CSS animations, gradient backgrounds, and glass-morphism effects (semi-transparent container with backdrop) for visual appeal

**Layout Strategy:**
- Centered content using flexbox (`display: flex`, `justify-content: center`, `align-items: center`)
- Mobile-first viewport meta tag ensures proper scaling on mobile devices
- Container-based layout with max-width constraint for readability

**Visual Design:**
- Purple gradient background (`linear-gradient(135deg, #667eea 0%, #764ba2 100%)`)
- White semi-transparent card container with border radius and shadow for depth
- Fade-in-up animation (`fadeInUp`) for progressive content reveal
- Accessible color contrast between text and backgrounds
- Bilingual content: "Hello World" in English and "สวัสดีชาวโลก" in Thai

### Backend Architecture

**Not applicable** - This is a static website with no server-side processing, API endpoints, or backend logic.

### Data Storage

**Not applicable** - No database or persistent storage is used. This is a stateless static page.

### Authentication & Authorization

**Not applicable** - No user authentication or authorization mechanisms are implemented.

## External Dependencies

**None** - This project has zero external dependencies. It uses:
- No third-party CSS frameworks (Bootstrap, Tailwind, etc.)
- No JavaScript libraries or frameworks (React, Vue, jQuery, etc.)
- No CDN resources
- No web fonts (relies on system fonts: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif)
- No external APIs or services
- No build tools or package managers

The entire application runs client-side in any modern web browser without requiring internet connectivity or external resources.

## Deployment

The website is served using Python's built-in HTTP server module on port 5000. The workflow is configured to automatically start the server when the project runs.
