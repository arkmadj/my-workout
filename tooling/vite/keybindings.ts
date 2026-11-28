import qrcode from 'qrcode-terminal'
import * as os from 'os'
import type { NetworkInterfaceInfo } from 'os'
import type { Plugin, ViteDevServer } from 'vite'
import type { AddressInfo } from 'net'
import * as readline from 'readline'

/**
 * Configuration options for the keybindings plugin
 */
export interface VitePluginKeybindingsOptions {
  /**
   * Whether to enable the keybindings
   * @default true
   */
  enabled?: boolean

  /**
   * Protocol to use for the network URL (http or https)
   * @default 'http'
   */
  protocol?: 'http' | 'https'

  /**
   * Whether to generate a small QR code (more compact display)
   * @default true
   */
  smallQR?: boolean
}

/**
 * Network information containing IP and port
 */
interface NetworkInfo {
  ip: string
  port: number
}

/**
 * Gets the local network IP address from available network interfaces
 * Filters out internal/loopback addresses and non-IPv4 addresses
 *
 * @returns The local IPv4 address or null if not found
 */
function getLocalNetworkIP(): string | null {
  const interfaces: NodeJS.Dict<NetworkInterfaceInfo[]> = os.networkInterfaces()

  for (const name of Object.keys(interfaces)) {
    const interfaceInfos = interfaces[name]

    if (!interfaceInfos) {
      continue
    }

    for (const iface of interfaceInfos) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address
      }
    }
  }

  return null
}

/**
 * Builds the network URL from network info and protocol
 */
function buildNetworkUrl(
  networkInfo: NetworkInfo,
  protocol: 'http' | 'https'
): string {
  return `${protocol}://${networkInfo.ip}:${networkInfo.port}`
}

/**
 * Displays the QR code in the terminal
 */
function displayQRCode(networkUrl: string, small: boolean): void {
  console.log('\n')
  console.log('  📱 Scan to open on your mobile device:')
  console.log('  ----------------------------------------')

  qrcode.generate(networkUrl, { small }, (qr: string): void => {
    console.log(qr)
  })

  console.log(`  🌐 Network URL: ${networkUrl}`)
  console.log('  ----------------------------------------')
  console.log('  💡 Make sure your mobile device is on the same network')
  console.log('\n')
}

/**
 * Displays the help message with available keybindings
 */
function displayHelp(): void {
  console.log('\n')
  console.log('  ⌨️  Custom keybindings:')
  console.log('  ----------------------------------------')
  console.log('  press qr + enter → show QR code')
  console.log('  press urls + enter → show server URLs')
  console.log('  press keys + enter → show this help')
  console.log('  ----------------------------------------')
  console.log('\n')
}

/**
 * Displays the server URLs
 */
function displayUrls(port: number, networkUrl: string | null): void {
  console.log('\n')
  console.log('  🔗 Server URLs:')
  console.log('  ----------------------------------------')
  console.log(`  ➜  Local:   http://localhost:${port}/`)
  if (networkUrl) {
    console.log(`  ➜  Network: ${networkUrl}/`)
  }
  console.log('  ----------------------------------------')
  console.log('\n')
}

/**
 * Sets up keyboard input handling for the terminal
 */
function setupKeybindings(
  server: ViteDevServer,
  options: Required<VitePluginKeybindingsOptions>
): void {
  const address = server.httpServer?.address()
  if (typeof address !== 'object' || address === null) {
    return
  }

  const port = (address as AddressInfo).port
  const localIP = getLocalNetworkIP()
  const networkInfo: NetworkInfo | null = localIP ? { ip: localIP, port } : null
  const networkUrl = networkInfo
    ? buildNetworkUrl(networkInfo, options.protocol)
    : null

  // Create readline interface for keyboard input
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  })

  // Prevent readline from echoing input
  if (process.stdin.isTTY) {
    process.stdin.setRawMode(false)
  }

  rl.on('line', (input: string) => {
    const key = input.trim().toLowerCase()

    switch (key) {
      case 'qr':
        if (networkUrl) {
          displayQRCode(networkUrl, options.smallQR)
        } else {
          console.log('  ⚠️  Could not detect network IP for QR code')
        }
        break

      case 'urls':
        displayUrls(port, networkUrl)
        break

      case 'keys':
        displayHelp()
        break

      default:
        // Let Vite handle its own shortcuts (r, u, o, c, q, h)
        break
    }
  })

  // Clean up readline on server close
  server.httpServer?.on('close', () => {
    rl.close()
  })

  // Show help message after server starts
  setTimeout(() => {
    console.log('\n  ⌨️  Custom: qr, urls, keys (type + enter)\n')
  }, 100)
}

/**
 * Vite plugin that adds convenient terminal keybindings for local development
 *
 * Custom Keybindings (don't conflict with Vite's built-in shortcuts):
 * - qr + enter: Show QR code for mobile device access
 * - urls + enter: Show server URLs (local and network)
 * - keys + enter: Show help with available keybindings
 *
 * Vite's built-in shortcuts still work:
 * - r + enter: Restart server
 * - u + enter: Show URL
 * - o + enter: Open in browser
 * - c + enter: Clear console
 * - q + enter: Quit
 * - h + enter: Show Vite help
 *
 * @param options - Optional configuration for the plugin
 * @returns Vite plugin object
 *
 * @example
 * ```typescript
 * import vitePluginKeybindings from './tooling/vite/keybindings'
 *
 * export default defineConfig({
 *   plugins: [vitePluginKeybindings()]
 * })
 * ```
 */
export default function vitePluginKeybindings(
  options: VitePluginKeybindingsOptions = {}
): Plugin {
  const resolvedOptions: Required<VitePluginKeybindingsOptions> = {
    enabled: options.enabled ?? true,
    protocol: options.protocol ?? 'http',
    smallQR: options.smallQR ?? true,
  }

  return {
    name: 'vite-plugin-keybindings',

    configureServer(server: ViteDevServer): void {
      if (!resolvedOptions.enabled) {
        return
      }

      server.httpServer?.once('listening', (): void => {
        setupKeybindings(server, resolvedOptions)
      })
    },
  }
}

// Named export for ESM compatibility
export { vitePluginKeybindings }
