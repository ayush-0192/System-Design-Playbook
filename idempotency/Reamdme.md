
# Idempotency

## Overview

Idempotency is a property of a system where executing the same operation multiple times produces the same effect as executing it once.

In distributed systems, network failures, client retries, timeouts, and concurrent requests can cause the same operation to be executed multiple times. Without proper handling, this can result in duplicate business side effects such as multiple payments, orders, or transactions.

Idempotency ensures that repeated requests for the same logical operation do not produce duplicate business effects.

### Core Principle

**Claim → Execute → Record → Replay**

### Key Objectives

- Prevent duplicate execution of the same logical operation.
- Handle concurrent requests safely.
- Return previously stored responses for completed requests.
- Maintain consistency during retries and failures.

