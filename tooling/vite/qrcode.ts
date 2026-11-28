import qrcode from 'qrcode-terminal'
import * as os from 'os'
import type { NetworkInterfaceInfo } from 'os'
import type { Plugin, ViteDevServer } from 'vite'
import type { AddressInfo } from 'net'

/**
 * Configuration options for the QR code plugin
 */
export interface VitePluginQRCodeOptions {
  /**
   * Whether to generate a small QR code (more compact display)
   * @default true
   */
  small?: boolean

  /**
   * Custom console logger function for output
   * @default console.log
   */
  logger?: (message: string) => void

  /**
   * Whether to show informational messages around the QR code
   * @default true
   */
  showInfo?: boolean

  /**
   * Protocol to use for the URL (http or https)
   * @default 'http'
   */
  protocol?: 'http' | 'https'
}

/**
 * Network information containing IP and port
 */
interface NetworkInfo {
  ip: string
  port: number
}

/**
 * Result of attempting to get server address information
 */
type ServerAddressResult =
  | { success: true; address: AddressInfo }
  | { success: false; address: null }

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
      // Skip internal (loopback) and non-IPv4 addresses
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address
      }
    }
  }

  return null
}

/**
 * Safely extracts address information from the HTTP server
 *
 * @param server - The Vite development server instance
 * @returns Server address result with success flag and address info
 */
function getServerAddress(server: ViteDevServer): ServerAddressResult {
  const address = server.httpServer?.address()

  if (typeof address === 'object' && address !== null) {
    return { success: true, address: address as AddressInfo }
  }

  return { success: false, address: null }
}

/**
 * Builds the network URL from network info and protocol
 *
 * @param networkInfo - Object containing IP and port
 * @param protocol - HTTP protocol to use
 * @returns Formatted network URL string
 */
function buildNetworkUrl(
  networkInfo: NetworkInfo,
  protocol: 'http' | 'https'
): string {
  return `${protocol}://${networkInfo.ip}:${networkInfo.port}`
}

/**
 * Displays the QR code and network information in the console
 *
 * @param networkUrl - The URL to encode in the QR code
 * @param options - Plugin configuration options
 */
function displayQRCode(
  networkUrl: string,
  options: Required<VitePluginQRCodeOptions>
): void {
  const { logger, showInfo, small } = options

  if (showInfo) {
    logger('\n')
    logger('  📱 Scan to open on your mobile device:')
    logger('  ----------------------------------------')
  }

  qrcode.generate(networkUrl, { small }, (qr: string): void => {
    logger(qr)
  })

  if (showInfo) {
    logger(`  🌐 Network URL: ${networkUrl}`)
    logger('  ----------------------------------------')
    logger('  💡 Make sure your mobile device is on the same network')
    logger('\n')
  }
}

/**
 * Displays a warning when network IP cannot be detected
 *
 * @param logger - Logger function for output
 */
function displayNetworkWarning(logger: (message: string) => void): void {
  logger('\n')
  logger('  ⚠️  Could not detect local network IP address')
  logger('  💡 QR code generation requires a network connection')
  logger('\n')
}

/**
 * Vite plugin that displays a QR code for the dev server URL
 * Allows easy access from mobile devices on the same network
 *
 * @param options - Optional configuration for the plugin
 * @returns Vite plugin object
 *
 * @example
 * ```typescript
 * // Basic usage
 * import vitePluginQRCode from './tooling/vite/qrcode'
 *
 * export default defineConfig({
 *   plugins: [vitePluginQRCode()]
 * })
 *
 * // With options
 * export default defineConfig({
 *   plugins: [
 *     vitePluginQRCode({
 *       small: true,
 *       showInfo: true,
 *       protocol: 'http'
 *     })
 *   ]
 * })
 * ```
 */
export default function vitePluginQRCode(
  options: VitePluginQRCodeOptions = {}
): Plugin {
  const resolvedOptions: Required<VitePluginQRCodeOptions> = {
    small: options.small ?? true,
    logger: options.logger ?? console.log,
    showInfo: options.showInfo ?? true,
    protocol: options.protocol ?? 'http',
  }

  return {
    name: 'vite-plugin-qrcode',

    configureServer(server: ViteDevServer): void {
      server.httpServer?.once('listening', (): void => {
        const addressResult = getServerAddress(server)

        if (!addressResult.success) {
          return
        }

        const localIP = getLocalNetworkIP()

        if (localIP) {
          const networkInfo: NetworkInfo = {
            ip: localIP,
            port: addressResult.address.port,
          }
          const networkUrl = buildNetworkUrl(
            networkInfo,
            resolvedOptions.protocol
          )

          displayQRCode(networkUrl, resolvedOptions)
        } else {
          displayNetworkWarning(resolvedOptions.logger)
        }
      })
    },
  }
}

// Named export for ESM compatibility
export { vitePluginQRCode }
