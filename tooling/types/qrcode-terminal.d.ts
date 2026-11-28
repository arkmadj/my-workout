/**
 * Type declarations for qrcode-terminal module
 * @see https://www.npmjs.com/package/qrcode-terminal
 */
declare module 'qrcode-terminal' {
  /**
   * Options for QR code generation
   */
  export interface QRCodeOptions {
    /**
     * Whether to generate a small QR code
     * When true, uses smaller block characters for a more compact display
     * @default false
     */
    small?: boolean
  }

  /**
   * Callback function for asynchronous QR code generation
   * @param qrCode - The generated QR code as a string
   */
  export type QRCodeCallback = (qrCode: string) => void

  /**
   * Generates a QR code and outputs it to the terminal
   * @param text - The text or URL to encode in the QR code
   * @param options - Optional configuration for QR code generation
   * @param callback - Optional callback that receives the generated QR code string
   */
  export function generate(
    text: string,
    options?: QRCodeOptions,
    callback?: QRCodeCallback
  ): void

  /**
   * Generates a QR code and outputs it to the terminal (without options)
   * @param text - The text or URL to encode in the QR code
   * @param callback - Callback that receives the generated QR code string
   */
  export function generate(text: string, callback: QRCodeCallback): void

  /**
   * Sets the error correction level for QR code generation
   * @param level - Error correction level ('L', 'M', 'Q', 'H')
   * - 'L' - Low (~7% correction capacity)
   * - 'M' - Medium (~15% correction capacity)
   * - 'Q' - Quartile (~25% correction capacity)
   * - 'H' - High (~30% correction capacity)
   */
  export function setErrorLevel(level: 'L' | 'M' | 'Q' | 'H'): void

  const qrcode: {
    generate: typeof generate
    setErrorLevel: typeof setErrorLevel
  }

  export default qrcode
}
