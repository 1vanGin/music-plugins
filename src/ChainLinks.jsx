import { Fragment } from 'react';
import { findChainPlugin } from './catalog.js';

export default function ChainLinks({ names, separator = ' / ' }) {
  return names.map((label, position) => {
    const plugin = findChainPlugin(label);
    return (
      <Fragment key={label}>
        {position > 0 && separator}
        {plugin ? <a href={`#plugin=${encodeURIComponent(plugin.key)}`}>{label}</a> : label}
      </Fragment>
    );
  });
}
