# Status Ink

Status Ink animates short statuses for UI surfaces. The context separates the caller-owned status from the visual treatment used to render it.

## Language

**Status**:
A caller-owned phrase that represents a state or progress message.
_Avoid_: Built-in status, default message, label

**Display text**:
The currently visible string while a status is entering or transitioning. Display text does not include timing data.
_Avoid_: Status, frame

**Text frame**:
A generated animation step containing display text and timing data.
_Avoid_: Display text

**Text effect**:
A behavior that turns status text into text frames.
_Avoid_: Preset, transition type

**Text effect input**:
The user-visible text model passed to a text effect. It exposes whole visible characters rather than UTF-16 code units.
_Avoid_: Grapheme wrapper, string helper

**Seed**:
A caller-owned stable value used to make status, text effect, and text frame choices repeatable.
_Avoid_: Random value, ID

**Random source**:
A caller-owned source of random values used when the caller needs direct control over repeatable or test-specific animation choices.
_Avoid_: Seed

**Status order**:
The sequence in which caller-owned statuses are played by an animator.
_Avoid_: Sort order

**Animator**:
The framework-neutral coordinator that selects statuses and text effects, then plays text frames over time.
_Avoid_: Component, renderer

**Reduced motion**:
An accessibility mode where status changes continue but text effect frames are skipped.
_Avoid_: Disabled animation

**Adapter**:
A package that connects Status Ink behavior to a UI framework.
_Avoid_: Wrapper, binding

**Visual treatment**:
Adapter-layer presentation around display text, including shimmer and assistive announcement behavior.
_Avoid_: Core effect, animation behavior

**Announcement text**:
A completed status exposed to assistive technology instead of intermediate display text.
_Avoid_: Live text, display text
