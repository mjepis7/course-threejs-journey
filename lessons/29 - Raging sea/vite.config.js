import { normalizePath } from 'vite'
import glsl from 'vite-plugin-glsl'

export default {
    root: 'src/',
    publicDir: '../public/',
    base: './',
    server:
    {
        open: true,
        host: true // Open to local network and display URL
    },
    build:
    {
        outDir: '../dist', // Output in the dist/ folder
        emptyOutDir: true, // Empty the folder first
        sourcemap: true // Add sourcemap
    },
    plugins:
    [
        // Minimalist plugin to reload the page on file change in ./public/
        {
            name: 'reload-on-public-change',
            configureServer(server)
            {
                server.watcher.on('all', (event, file) =>
                {
                    if(normalizePath(file).startsWith(server.config.publicDir))
                        server.ws.send({ type: 'full-reload' })
                })
            }
        },
        glsl() // Handle shader files
    ]
}
