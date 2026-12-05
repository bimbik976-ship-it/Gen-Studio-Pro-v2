# Spa Visual Studio Update

## Added
- New **Spa Visual Studio** sub-tab inside the existing Spa workspace. The original Spa Decor Analyzer remains available and unchanged.
- Text-only spa visual brief workflow that returns exactly three standalone Text-to-Image prompts.
- System-locked camera viewpoint/framing across all three prompts.
- Editable quantity controls for flowers, spa towels, candles, and oil bottles (1–12 in the UI; backend safely clamps to 0–24).
- Soft/Serenada color selections for each decoration category.
- Zen stones and bamboo spa tray are described as fixed scene elements, not quantity-controlled items.
- Local recent-prompt history is supplied to the model for text-level repetition avoidance; a Jaccard-style overlap warning flags potentially similar returned prompts.
- Copy and handoff to the existing Image Generator.
- New server route `/api/generate-spa-visual-prompts` using the existing server-side Kie.ai chat gateway.

## Chat model configuration
- The GPT-5.6 catalog label/API model mapping is aligned to **GPT-5.6 Luna / `gpt-5-6-luna`**, matching the requested app configuration.
- Model catalog labels now state that a live API-key test is required rather than claiming account-specific live verification.
- Existing model transport and error parsing are reused; the application does not fabricate successful chat responses.

## Deployment
1. Extract this ZIP's project files to a clean repository root (do not deploy the nested ZIP as a folder).
2. Set the required Kie.ai key through the app's API Key manager or deployment environment as documented in `.env.example`; never commit a real key.
3. Install dependencies with `npm install` and run `npm run build` locally where possible.
4. Deploy the project root to Vercel. The existing catch-all API handler and the explicit new route wrapper are included.
5. After deployment, connect a valid Kie.ai key and generate one test prompt set with each intended chat model. Model availability depends on Kie.ai account/provider access.

## Validation note
Source structure and TypeScript parsing were inspected. A complete dependency-backed build could not be completed in this packaging environment because package installation timed out and dependencies were unavailable; therefore this archive is not represented as having passed a production build or live Kie.ai model test. Run `npm install`, `npm run lint`, and `npm run build` in the deployment environment before publishing.

## Repetition-detection scope
The implemented detector uses prior prompt text from this browser's local history and flags high lexical overlap. It is not image-embedding/perceptual-hash comparison of generated images, and it cannot guarantee YouTube reused-content or monetization approval.
