import { pathToFileURL } from 'url';
import { transformSync } from '@swc/core';

export async function load(url, context, nextLoad) {
  if (url.endsWith('.js')) {
    const { source } = await nextLoad(url, context);
    const { code } = transformSync(source.toString(), {
      jsc: {
        parser: {
          syntax: 'ecmascript',
          decorators: true,
        },
        transform: {
          legacyDecorator: true,
          decoratorMetadata: true,
        },
        target: 'es2021',
      },
      module: {
        type: 'commonjs',
      },
    });
    return { format: 'module', source: code };
  }
  return nextLoad(url, context);
}
