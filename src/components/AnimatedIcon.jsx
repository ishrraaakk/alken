import { HugeiconsIcon } from '@hugeicons/react';
import { HUGEICONS } from '../lib/hugeicons-map';

const ACCENT = '#1BBBC5';

/**
 * Site-wide Hugeicons wrapper (Stroke Rounded free set).
 * Keeps the previous `name` API so call sites stay stable.
 * Lordicon-only props (trigger/target/state) are accepted and ignored.
 */
export default function AnimatedIcon({
  name,
  icon,
  size = 20,
  color,
  colors,
  strokeWidth = 1.8,
  className = '',
  style,
  altIcon,
  showAlt = false,
  // ignored legacy Lordicon props
  trigger: _trigger,
  target: _target,
  state: _state,
  src: _src,
  loading: _loading,
  ...rest
}) {
  const resolved = icon || HUGEICONS[name];
  if (!resolved) return null;

  const resolvedColor =
    color ||
    colors?.primary ||
    (typeof colors === 'string' ? colors : undefined) ||
    'currentColor';

  return (
    <HugeiconsIcon
      icon={resolved}
      altIcon={altIcon ? (HUGEICONS[altIcon] || altIcon) : undefined}
      showAlt={showAlt}
      size={size}
      color={resolvedColor}
      strokeWidth={strokeWidth}
      className={`animated-icon ${className}`.trim()}
      style={style}
      {...rest}
    />
  );
}

export { HUGEICONS };
