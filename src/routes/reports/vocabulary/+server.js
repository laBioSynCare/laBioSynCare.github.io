import report from './report.html?raw'
import * as release from '../../../ui/entrance/releaseMetadata.js'

// The draft W3C Community Group report, at /reports/vocabulary/. It is a ReSpec
// document rather than a Workbench page, so it is served as written, outside the
// app shell. A plain file under static/ could not read the current release and
// named one that five later ones had replaced. Each %NAME% in report.html is
// filled from the module the rest of the site reads, and a name that module does
// not export fails the build.
export const prerender = true
export const trailingSlash = 'always'

export function GET() {
  const html = report.replace(/%([A-Z_]+)%/g, (_, name) => {
    if (!(name in release)) throw new Error(`report.html: releaseMetadata.js has no ${name}`)
    return release[name]
  })
  // Without a charset on purpose: SvelteKit writes index.html only for exactly
  // this type, and the document declares UTF-8 itself.
  return new Response(html, { headers: { 'content-type': 'text/html' } })
}
