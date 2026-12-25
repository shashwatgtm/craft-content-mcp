# Launch copy check

Draft for review. This tool is unavailable in the public connector.

## Proposed description

Check launch copy before publication. Paste the draft or supply labelled assets. Get word and character counts for each line or asset and compare them with any limits you supply. The checker flags superlatives, dashes, exclamation marks, numbers and units without matching evidence, invalid dates, weekday mismatches and unresolved speaker approval. Supply a review date to check for past launches and future sources.

The checker uses only your inputs. It does not open sources, verify claims, grant permission or publish content.

## Input schema

The input is an object. Use exactly one of these formats.

* **Pasted text** requires `pasted_text`. Each nonblank line becomes an asset. Supply at most 200 nonblank lines. The `claims`, `dates` and `quotes` lists are optional.
* **Asset rows** require `assets`, `claims`, `dates` and `quotes`. Supply at least one asset. The other lists may be empty.

Both formats accept an optional `as_of` review date. Use text for dates, with the year, month and day in ISO order. Every text field has a schema limit of 20000 characters. Each list holds at most 200 objects. Use only the fields listed here. Each row needs every field below unless marked optional.

### Assets

* `label` and `text` are strings.
* `character_limit` is an optional number of zero or more.

### Claims

* `id`, `claim`, `source` and `excerpt` are strings. Supply the claim and the passage that supports it.
* `source_type` accepts `url`, `interview`, `document` or `internal_record`. You may omit it for a valid HTTP or HTTPS address. Identify the type for other records.
* `source_date` is a string. Supply an ISO calendar date or a year and month.
* `status` accepts `verified_opened`, `as_pasted`, `user_supplied`, `unverified` or `conflicting`. This is your assessment of the source.

### Dates

* `date` is an ISO calendar date string.
* `weekday` is the full English name of the day as written in the draft.

### Quotes

* `text` and `source` are strings.
* `approval` accepts `approved_by_speaker`, `draft_for_approval` or `unknown`.

## Reading the result

The report shows counts, date checks, quote status, evidence count and findings. MISSING identifies a gap. Checks that have enough information still run. If a required field is missing, the text response includes those checks and asks for the field. The checker assumes no review date, age limit for evidence, currency or character limit.

## JSON input schema

The draft validates the input against this schema and checks that only one copy format was supplied.

```json
{
  "type": "object",
  "properties": {
    "pasted_text": {"type": "string", "maxLength": 20000},
    "as_of": {"type": "string", "maxLength": 20000},
    "assets": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "label": {"type": "string", "maxLength": 20000},
          "text": {"type": "string", "maxLength": 20000},
          "character_limit": {
            "type": "number",
            "minimum": 0
          }
        },
        "required": [
          "label",
          "text"
        ],
        "additionalProperties": false
      },
      "minItems": 1,
      "maxItems": 200
    },
    "claims": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {"type": "string", "maxLength": 20000},
          "claim": {"type": "string", "maxLength": 20000},
          "source": {"type": "string", "maxLength": 20000},
          "source_type": {
            "type": "string",
            "maxLength": 20000,
            "enum": [
              "url",
              "interview",
              "document",
              "internal_record"
            ]
          },
          "source_date": {"type": "string", "maxLength": 20000},
          "excerpt": {"type": "string", "maxLength": 20000},
          "status": {
            "type": "string",
            "maxLength": 20000,
            "enum": [
              "verified_opened",
              "as_pasted",
              "user_supplied",
              "unverified",
              "conflicting"
            ]
          }
        },
        "required": [
          "id",
          "claim",
          "source",
          "source_date",
          "excerpt",
          "status"
        ],
        "additionalProperties": false
      },
      "minItems": 0,
      "maxItems": 200
    },
    "dates": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "date": {"type": "string", "maxLength": 20000},
          "weekday": {"type": "string", "maxLength": 20000}
        },
        "required": [
          "date",
          "weekday"
        ],
        "additionalProperties": false
      },
      "minItems": 0,
      "maxItems": 200
    },
    "quotes": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "text": {"type": "string", "maxLength": 20000},
          "approval": {
            "type": "string",
            "maxLength": 20000,
            "enum": [
              "approved_by_speaker",
              "draft_for_approval",
              "unknown"
            ]
          },
          "source": {"type": "string", "maxLength": 20000}
        },
        "required": [
          "text",
          "approval",
          "source"
        ],
        "additionalProperties": false
      },
      "minItems": 0,
      "maxItems": 200
    }
  },
  "required": [],
  "additionalProperties": false,
  "anyOf": [
    {
      "required": [
        "pasted_text"
      ]
    },
    {
      "required": [
        "assets",
        "claims",
        "dates",
        "quotes"
      ]
    }
  ]
}
```
