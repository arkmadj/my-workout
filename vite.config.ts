/// <reference types="vitest" />
import { defineConfig, type UserConfig, type ProxyOptions } from 'vite'
import react from '@vitejs/plugin-react'
import svgr from 'vite-plugin-svgr'
import tailwindcss from '@tailwindcss/vite'
import vitePluginKeybindings from './tooling/vite/keybindings'
import { resolve } from 'path'
import type { InlineConfig as VitestInlineConfig } from 'vitest/node'
import vitePluginQRCode from './tooling/vite/qrcode'

/**
 * Path alias configuration for module resolution
 */
interface PathAliasConfig {
  /** Alias pattern (e.g., '@') */
  alias: string
  /** Target path to resolve to */
  path: string
}

/**
 * Server proxy configuration for API requests
 */
interface ProxyConfig {
  /** URL path prefix to proxy (e.g., '/api') */
  path: string
  /** Target server URL */
  target: string
  /** Whether to change the origin header */
  changeOrigin?: boolean
}

/**
 * Build output configuration options
 */
interface BuildConfig {
  /** Output directory for built files */
  outDir: string
  /** Whether to generate source maps */
  sourcemap: boolean
}

/**
 * Test coverage configuration
 */
interface CoverageConfig {
  /** Coverage provider to use */
  provider: 'v8' | 'istanbul'
  /** Reporter formats */
  reporter: Array<
    'text' | 'json' | 'html' | 'lcov' | 'clover' | 'cobertura' | 'text-summary'
  >
  /** Patterns to exclude from coverage */
  exclude: string[]
  /** Patterns to include in coverage */
  include?: string[]
  /** Include all files in coverage, even untested ones */
  all?: boolean
  /** Enable clean coverage results before running tests */
  clean?: boolean
  /** Output directory for coverage reports */
  reportsDirectory?: string
  /** Skip files without executable code */
  skipFull?: boolean
  /** Coverage thresholds to enforce */
  thresholds?: {
    /** Minimum line coverage percentage */
    lines?: number
    /** Minimum function coverage percentage */
    functions?: number
    /** Minimum branch coverage percentage */
    branches?: number
    /** Minimum statement coverage percentage */
    statements?: number
    /** Per-file thresholds - fail if any file falls below these */
    perFile?: boolean
  }
}

/**
 * Vitest testing configuration
 */
interface TestConfig {
  /** Enable global test functions */
  globals: boolean
  /** Test environment */
  environment: 'node' | 'jsdom' | 'happy-dom' | 'edge-runtime'
  /** Setup files to run before tests */
  setupFiles: string[]
  /** Test file patterns to include */
  include: string[]
  /** Whether to pass with no tests found */
  passWithNoTests: boolean
  /** Coverage configuration */
  coverage: CoverageConfig
  /** CSS configuration for tests - can be false to disable CSS processing */
  css?:
    | boolean
    | {
        modules?: {
          classNameStrategy?: 'scoped' | 'non-scoped'
        }
      }
  /** Watch mode exclude patterns */
  watchExclude?: string[]
  /** Reporter configuration */
  reporters?: Array<'default' | 'verbose' | 'dot' | 'json' | 'junit'>
}

// =============================================================================
// Configuration Values
// =============================================================================

/**
 * Path alias mappings for import resolution
 */
const pathAliases: PathAliasConfig[] = [{ alias: '@', path: './src' }]

/**
 * Development server port
 */
const DEV_SERVER_PORT = 3000

/**
 * API proxy configurations
 */
const proxyConfigs: ProxyConfig[] = [
  {
    path: '/api',
    target: 'http://localhost:3001',
    changeOrigin: true,
  },
]

/**
 * Build output configuration
 */
const buildConfig: BuildConfig = {
  outDir: 'dist',
  sourcemap: true,
}

/**
 * Test configuration for Vitest
 */
const testConfig: TestConfig = {
  globals: true,
  environment: 'jsdom',
  setupFiles: ['./src/test/setup.js'],
  include: [
    'src/**/*.{test,spec}.{js,jsx,ts,tsx}',
    'server/**/*.{test,spec}.{js,jsx,ts,tsx}',
  ],
  passWithNoTests: true,
  watchExclude: ['node_modules', 'dist', 'coverage'],
  reporters: ['default'],
  coverage: {
    provider: 'v8',
    // Multiple reporters for different use cases:
    // - text: Console output for quick visibility
    // - text-summary: Brief summary in console
    // - html: Interactive HTML report for detailed analysis
    // - json: Machine-readable format for CI/CD integration
    // - lcov: Industry standard format for coverage services (Codecov, Coveralls)
    // - cobertura: XML format for Jenkins and other CI tools
    reporter: ['text', 'text-summary', 'html', 'json', 'lcov', 'cobertura'],
    // Output directory for coverage reports
    reportsDirectory: './coverage',
    // Include all source files in coverage, even if not tested
    // This provides accurate visibility into overall code coverage
    all: true,
    // Clean previous coverage results before running
    clean: true,
    // Don't skip files that are 100% covered (show them in reports)
    skipFull: false,
    // Files to include in coverage analysis
    include: ['src/**/*.{js,jsx,ts,tsx}', 'server/**/*.{js,ts}'],
    // Files to exclude from coverage analysis
    exclude: [
      // Node modules
      'node_modules/**',
      // Test files themselves
      'src/**/*.{test,spec}.{js,jsx,ts,tsx}',
      'server/**/*.{test,spec}.{js,ts}',
      // Test setup and utilities
      'src/test/**',
      // Type definitions
      'src/types/**',
      '**/*.d.ts',
      // Configuration files
      'vite.config.ts',
      'scripts/**',
      // Build output
      'dist/**',
      // Static assets
      'public/**',
      // Documentation
      'docs/**',
      // Docker configuration
      'docker/**',
      // Entry points (minimal logic)
      'src/app/main.jsx',
      'src/app/index.css',
      // Constants and static data
      'src/constants/**',
    ],
    // Coverage thresholds - enforce minimum coverage levels
    // These can be adjusted based on project goals
    thresholds: {
      // Overall project thresholds
      lines: 0, // Set to desired minimum (e.g., 80)
      functions: 0, // Set to desired minimum (e.g., 80)
      branches: 0, // Set to desired minimum (e.g., 70)
      statements: 0, // Set to desired minimum (e.g., 80)
      // Per-file thresholds (optional - set to true to fail if any file is below)
      perFile: false,
    },
  },
  css: false, // Disable CSS processing in tests to avoid Tailwind plugin issues
}

// =============================================================================
// Helper Functions
// =============================================================================

/**
 * Creates Vite path alias configuration from PathAliasConfig array
 *
 * @param aliases - Array of path alias configurations
 * @param rootDir - Root directory for resolving paths
 * @returns Record of alias to resolved path
 */
function createAliasConfig(
  aliases: PathAliasConfig[],
  rootDir: string
): Record<string, string> {
  return aliases.reduce<Record<string, string>>((acc, { alias, path }) => {
    acc[alias] = resolve(rootDir, path)
    return acc
  }, {})
}

/**
 * Creates Vite proxy configuration from ProxyConfig array
 *
 * @param proxies - Array of proxy configurations
 * @returns Record of path to proxy options
 */
function createProxyConfig(
  proxies: ProxyConfig[]
): Record<string, ProxyOptions> {
  return proxies.reduce<Record<string, ProxyOptions>>(
    (acc, { path, target, changeOrigin }) => {
      acc[path] = {
        target,
        changeOrigin: changeOrigin ?? true,
      }
      return acc
    },
    {}
  )
}

// =============================================================================
// Vite Configuration
// =============================================================================

/**
 * Check if we're running in test mode
 */
const isTestMode = process.env.VITEST === 'true'

/**
 * Vite configuration with full type safety
 * @see https://vitejs.dev/config/
 */
const config: UserConfig & { test: VitestInlineConfig } = {
  plugins: [
    // Exclude Tailwind CSS plugin in test mode to avoid compatibility issues
    ...(!isTestMode ? [tailwindcss()] : []),
    react(),
    svgr(),
    vitePluginQRCode(),
    vitePluginKeybindings(),
  ],

  resolve: {
    alias: createAliasConfig(pathAliases, __dirname),
  },

  server: {
    port: DEV_SERVER_PORT,
    proxy: createProxyConfig(proxyConfigs),
  },

  build: buildConfig,

  test: testConfig,
}

export default defineConfig(config)
