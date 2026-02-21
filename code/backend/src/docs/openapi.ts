/**
 * @openapi
 * /health:
 *   get:
 *     summary: Health check
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: Service status
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status: { type: string, example: ok }
 *                 service: { type: string, example: nexis-backend }
 *
 * @openapi
 * /memory:
 *   get:
 *     summary: List memory facts
 *     tags: [Memory]
 *     parameters:
 *       - in: query
 *         name: provider
 *         schema: { type: string, default: chatgpt }
 *         description: Provider (chatgpt, claude, gemini, mistral)
 *       - in: query
 *         name: forMount
 *         schema: { type: string, enum: [true, false] }
 *         description: If true, return only mount-ready facts (filtered)
 *     responses:
 *       200:
 *         description: List of facts
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 facts: { type: array, items: { $ref: '#/components/schemas/MemoryFact' } }
 *                 summary: { type: object, properties: { count: { type: number }, provider: { type: string } } }
 *
 * @openapi
 * /memory/mount-bundle:
 *   get:
 *     summary: Get mount-ready facts for prompt injection
 *     tags: [Memory]
 *     parameters:
 *       - in: query
 *         name: provider
 *         schema: { type: string, default: chatgpt }
 *     responses:
 *       200:
 *         description: Compact bundle for injection
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 bundle:
 *                   type: object
 *                   properties:
 *                     facts: { type: array, items: { type: string } }
 *                     formatted: { type: string }
 *                     metadata: { type: object }
 *
 * @openapi
 * /memory/extract:
 *   post:
 *     summary: Extract durable facts from conversation
 *     tags: [Memory]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [userId, provider, conversation]
 *             properties:
 *               userId: { type: string }
 *               provider: { type: string }
 *               conversation:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     role: { type: string, enum: [user, assistant] }
 *                     text: { type: string }
 *               settings:
 *                 type: object
 *                 properties:
 *                   incognitoMode: { type: boolean }
 *     responses:
 *       200:
 *         description: Extracted fact candidates
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 candidates:
 *                   type: array
 *                   items: { $ref: '#/components/schemas/FactCandidate' }
 *
 * @openapi
 * /memory/merge:
 *   post:
 *     summary: Merge extracted facts into store
 *     tags: [Memory]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [userId, provider, candidates]
 *             properties:
 *               userId: { type: string }
 *               provider: { type: string }
 *               candidates:
 *                 type: array
 *                 items: { $ref: '#/components/schemas/FactCandidate' }
 *               defaultVisibility: { type: string, enum: [all, private] }
 *     responses:
 *       200:
 *         description: Merge result
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 added: { type: array, items: { $ref: '#/components/schemas/MemoryFact' } }
 *                 updated: { type: array, items: { $ref: '#/components/schemas/MemoryFact' } }
 *                 ignored: { type: array, items: { type: string } }
 *                 memoryCount: { type: number }
 *
 * @openapi
 * /memory/{id}:
 *   patch:
 *     summary: Update a fact
 *     tags: [Memory]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               visibility: { type: string, enum: [all, private, allowlist] }
 *               text: { type: string }
 *               isTemporary: { type: boolean }
 *               expiresAt: { type: string, format: date-time }
 *               status: { type: string }
 *     responses:
 *       200:
 *         description: Updated fact
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/MemoryFact' }
 *       404:
 *         description: Fact not found
 *   delete:
 *     summary: Delete a fact
 *     tags: [Memory]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       204:
 *         description: Deleted
 *       404:
 *         description: Fact not found
 *
 * @openapi
 * /memory/events:
 *   get:
 *     summary: Get recent memory activity events
 *     tags: [Memory]
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10 }
 *     responses:
 *       200:
 *         description: Recent events
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 events: { type: array, items: { $ref: '#/components/schemas/MemoryEvent' } }
 *
 * @openapi
 * components:
 *   schemas:
 *     MemoryFact:
 *       type: object
 *       properties:
 *         id: { type: string }
 *         userId: { type: string }
 *         text: { type: string }
 *         type: { type: string }
 *         category: { type: string }
 *         sourceType: { type: string, enum: [chat_derived, user_entered] }
 *         providerLearnedFrom: { type: string }
 *         visibility: { type: string, enum: [all, private, allowlist] }
 *         confidence: { type: number }
 *         isTemporary: { type: boolean }
 *         expiresAt: { type: string, nullable: true }
 *         status: { type: string }
 *         createdAt: { type: string, format: date-time }
 *         updatedAt: { type: string, format: date-time }
 *     FactCandidate:
 *       type: object
 *       properties:
 *         text: { type: string }
 *         type: { type: string }
 *         category: { type: string }
 *         confidence: { type: number }
 *         sensitivity: { type: string }
 *         isTemporary: { type: boolean }
 *     MemoryEvent:
 *       type: object
 *       properties:
 *         id: { type: string }
 *         userId: { type: string }
 *         type: { type: string }
 *         factId: { type: string }
 *         message: { type: string }
 *         provider: { type: string }
 *         createdAt: { type: string, format: date-time }
 */

export {}; // Make this a module so swagger-jsdoc can scan it
