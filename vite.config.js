import react from '@vitejs/plugin-react'
export default { base: './', plugins: [react()], build: { chunkSizeWarningLimit: 1500, assetsInlineLimit: 0 } }
