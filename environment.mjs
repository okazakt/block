// Resolve from the module URL so even the first visit under the root PWA
// uses the preview namespace. Keep existing keys in both environments.
const path=new URL(import.meta.url).pathname
export const preview=path.startsWith('/dev/test1/')
export const storagePrefix=preview?'dev/test1:':''
