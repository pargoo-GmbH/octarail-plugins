---
name: tentacle
description: Use before the first call to a tool of the octarail gateway, an MCP server whose tools include octarail_list_integrations. Keep to it for the full task.
---

# Work through the octarail gateway

The octarail gateway is an MCP server. It connects you to the systems of one customer. Each system is an integration.

## Start

Call `octarail_list_integrations` before any other tool of the gateway. Obey the rules that it gives in all work with the gateway.

## During the task

- A **Stop** in a skill ends your turn. Ask its question. Wait for the answer of the person in a new message. The first request of the person is not an answer.
- At the start of each stage, read the skill of that stage again.
- After a summary of the conversation, call `octarail_list_integrations` again. Then read the skill of the current stage again. A summary does not keep the text of the rules and the skills.
- Name the integrations that you use in each answer.
- In Claude Code, some tools load only when you search for them. Use the tool search with the prefix or the tool name.

## More than one octarail server

Each octarail server is for a different customer. Two customers can have an integration with the same prefix. These are two different integrations. Do the full task on one server. If you do not know which customer the person means, ask.

## Files

To send a local file, use `octarail_upload_file` and run the `command` that it gives. If you cannot run the `command`, tell the person. Do not send the file in a different way.
