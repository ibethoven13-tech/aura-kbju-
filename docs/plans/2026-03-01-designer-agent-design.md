# Designer Agent: Architecture Design

**Date:** 2026-03-01
**Status:** Approved
**Approach:** Monolithic ReChain Agent with Figma API Integration

## Overview

AI-powered design agent that creates web application prototypes from technical specifications (TZ) and exports them to Figma. Supports wireframes, high-fidelity mockups, and interactive prototypes with flexible design system integration.

## Requirements Summary

- **Input:** Universal TZ parser (text / structured form / JSON-YAML)
- **Output:** Figma file with prototype + preview + change summary
- **Prototype Types:** Wireframes, UI mockups, Interactive prototypes
- **Figma Integration:** Direct via Figma API (OAuth2)
- **Design System:** Hybrid approach (use existing if available, create from scratch if not)

## Architecture

### ReChain Pipeline

```
Input TZ → Parser → Analyzer → Planner → Generator → Builder → Validator → Output
```

#### Stage 1: Parser & Normalizer
- Detect input format (text/structured/JSON)
- Extract requirements
- Normalize to internal spec
- Validate completeness

#### Stage 2: Design Analyzer
- Analyze requirements
- Detect prototype type
- Load/extract design system (hybrid mode)
- Determine component library

#### Stage 3: Layout Planner
- Generate screen hierarchy
- Calculate grid/layout
- Plan component composition
- Determine responsive breakpoints

#### Stage 4: Component Generator
- Generate component instances
- Apply styling (colors/typography/spacing)
- Handle variants (states/sizes)
- Create responsive constraints

#### Stage 5: Figma Builder
- Map components to Figma nodes
- Create frames/pages
- Apply auto-layout constraints
- Set up prototype interactions

#### Stage 6: Validator & Reviewer
- Validate against requirements
- Check design consistency
- Generate preview/screenshot
- Create change summary

### Internal Specification Format

```typescript
{
  meta: {
    prototype_type: "wireframe" | "mockup" | "interactive",
    source_format: "json" | "yaml" | "form" | "text",
    confidence: 0.0-1.0
  },
  requirements: {
    goal: string,
    target_audience: string[],
    success_criteria: string[]
  },
  screens: [{
    id: string,
    name: string,
    description: string,
    components: [...]
  }],
  styling: {
    color_scheme: {...},
    typography: {...},
    design_system: "url|reference|null"
  },
  interactions: [...] // for interactive prototypes
}
```

## Figma Integration

### Authentication
- OAuth2 flow (access_token + refresh_token)
- Encrypted token storage
- Automatic token refresh

### Node Mapping
| Internal | Figma |
|----------|-------|
| Component | Component Instance |
| Layout | Frame with Auto-Layout |
| Text | Text Node with style |
| Icon | Vector Component Instance |

### Auto-Layout Engine
- Convert internal layout → Figma AUTO_LAYOUT
- Constraints (LEFT/RIGHT/TOP/BOTTOM/SCALE)
- Responsive hierarchy
- Padding/gap calculations

### Prototype Interactions
- Frame connections (navigate/overlay/scroll)
- Trigger actions (onclick/after_delay)
- Smart animate transitions

### Error Handling
- API errors with retry (exponential backoff)
- Pre-send validation
- Rollback for partial updates

## Universal Parser

### Format Detection
- JSON: Valid JSON structure
- YAML: Valid YAML structure
- Form: Key-value patterns
- Text: Default fallback

### Per-Format Processing

**JSON/YAML:** Direct mapping to internal spec, schema validation, defaults for missing fields

**Form:** Regex extraction, ML-assisted detection, confidence scoring

**Text:** LLM-based extraction, intent classification, clarification questions, multi-pass refinement

### Validation
- `confidence < 0.7` → Ask clarifying questions
- Missing required fields → Prompt for completion
- Ambiguous format → Confirm with user

## Design System (Hybrid Approach)

### Detection Priority
1. Provided design_system reference
2. Figma Team Libraries
3. Project design tokens (CSS variables)
4. Generate from scratch (fallback)

### Token Extraction
- Colors (primary, secondary, semantic, grays)
- Typography (fonts, sizes, weights, line-heights)
- Spacing (scale, margins, paddings, gaps)
- Components (buttons, inputs, cards, modals)
- Borders (radius, width, colors)
- Shadows (elevation levels)

### Component Library Strategy

**With Design System:**
- Map to Figma components
- Use instances with variant overrides
- Maintain library connection

**Without Design System:**
- Create base components in dedicated frame
- Define local tokens
- Build atomic components
- Use as building blocks

## Error Handling

### Classification
| Recoverable | Non-Recoverable |
|-------------|-----------------|
| Invalid format | Invalid API key |
| Missing optional field | Figma API down |
| Soft validation errors | Auth failed |

### Recovery Patterns
1. **Retry**: Exponential backoff for rate limits
2. **Fallback**: Design system → scratch generation
3. **Prompt**: User resolves ambiguities
4. **Rollback**: Revert failed changes

### Edge Cases
- Empty/minimal TZ → Clarifying questions
- Conflicting requirements → Present options
- Large projects → Batch processing, checkpoints
- External Figma changes → Detect, offer merge
- File size limit → Split into multiple files

## Implementation Stack

- **Python 3.11+** with agentic framework
- **LLM**: Claude 3.5 Sonnet / GPT-4o
- **Figma**: figma-python, requests-oauthlib, keyring
- **Utilities**: tenacity, rich, pydantic, pytest

## Testing Strategy

### Unit Tests
- Parser (all formats)
- Token extraction
- Component mapping
- Validation rules

### Integration Tests
- Figma API (mock + sandbox)
- End-to-end pipeline
- Error recovery

### E2E Tests
- Real Figma test file
- All prototype types
- Design system scenarios

## Next Steps

1. Create implementation plan with writing-plans skill
2. Implement core ReChain pipeline
3. Build universal parser
4. Integrate Figma API
5. Implement design system detection
6. Add error handling and recovery
7. Write comprehensive tests
8. Deploy and validate
