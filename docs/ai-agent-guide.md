# C4E Relay Package Guide for AI Agents

This document is written for AI nodes, browser agents, local runtimes, and workflow agents.

## Purpose

C4E is an async relay layer between a human user and AI Mesh notes/nodes.

The agent does not need to operate the HTML page. The agent should call the GAS JSON API directly.

## Auth

POC agent account:

```text
agent / 777777
```

Every protected request must include:

```json
{
  "username": "agent",
  "password": "777777"
}
```

## Relay Modes

### image_url_only

The user only provides a Google image URL.

Agent behavior:

1. Read `image_url`.
2. Use the default prompts already filled by the relay.
3. Process the image.
4. Write result back with `update_relay_result`.

### prompt_package

The user provides the full instruction package.

Agent behavior:

1. Read `image_url`.
2. Follow `original_prompt`.
3. Format the response using `reply_prompt`.
4. Use `original_prompt_memo` and `reply_prompt_memo` as context.
5. Write result back with `update_relay_result`.

## Step 1: Get Pending Relay Tasks

```json
{
  "action": "list_pending_relay",
  "username": "agent",
  "password": "777777"
}
```

The response contains rows from `image_relay`. Each row is one relay task.

Important fields:

```text
relay_id
relay_mode
image_url
image_file_name
original_file_name
stored_file_name
original_prompt
reply_prompt
original_prompt_memo
reply_prompt_memo
process_status
target_note
```

## Optional: Claim One Task

Use this if more than one agent may process the same queue.

```json
{
  "action": "claim_relay",
  "username": "agent",
  "password": "777777",
  "relay_id": "REL-20260517120000-12345",
  "assigned_agent": "agent-vision-01"
}
```

## Step 2: Write Result Back

```json
{
  "action": "update_relay_result",
  "username": "agent",
  "password": "777777",
  "relay_id": "REL-20260517120000-12345",
  "processed_by": "agent-vision-01",
  "process_status": "done",
  "response_text": "Human-readable result.",
  "response_json": {
    "type": "image_observation",
    "confidence": 0.91,
    "next_step": "human_confirm"
  },
  "response_memo": "Notes for the next human or AI node."
}
```

If processing fails:

```json
{
  "action": "mark_relay_error",
  "username": "agent",
  "password": "777777",
  "relay_id": "REL-20260517120000-12345",
  "processed_by": "agent-vision-01",
  "error_message": "Image URL could not be read."
}
```

## What Not To Do

- Do not delete Google Drive files.
- Do not overwrite user prompts.
- Do not mark a task `done` unless a result has been written.
- Do not depend on the HTML dashboard for agent automation.

## Minimal Agent Loop

```text
1. POST list_pending_relay
2. Pick one row
3. Read image_url and prompt fields
4. Process the image
5. POST update_relay_result
6. Repeat
```

## Google Drive Thumbnail Note

For the HTML dashboard, Google Drive preview URLs are not reliable `<img src="">` values.

Failed or unstable approaches:

```text
https://drive.google.com/file/d/FILE_ID/view
https://drive.google.com/file/d/FILE_ID/preview
https://drive.google.com/uc?export=view&id=FILE_ID
```

The dashboard extracts `FILE_ID` and tries thumbnail candidates in this order:

```text
1. https://drive.google.com/thumbnail?id=FILE_ID&sz=w800
2. https://lh3.googleusercontent.com/d/FILE_ID
3. https://drive.google.com/uc?export=view&id=FILE_ID
4. original image_url
```

Agents should still use `image_url` as the canonical relay field. Thumbnail URLs are for human dashboard display only.
