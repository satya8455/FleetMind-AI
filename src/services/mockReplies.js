// Canned replies for `npm run dev:demo`. No AI model is involved.
const REPLIES = [
  {
    match: /java\s*21/i,
    text: `## Java 21 at a glance

Java 21 is a long-term support release. These are the features you will use most:

- **Virtual threads**: cheap threads for code that mostly waits on I/O.
- **Record patterns**: take a record apart directly in \`instanceof\` or \`switch\`.
- **Pattern matching for \`switch\`**: branch on type, with the compiler checking coverage.
- **Sequenced collections**: \`getFirst()\`, \`getLast()\` and \`reversed()\` on ordered collections.

\`\`\`java
sealed interface Shape permits Circle, Square {}
record Circle(double radius) implements Shape {}
record Square(double side) implements Shape {}

static double area(Shape shape) {
    return switch (shape) {
        case Circle(double r) -> Math.PI * r * r;
        case Square(double s) -> s * s;
    };
}
\`\`\`

There is no \`default\` branch because \`Shape\` is sealed, so the compiler knows every case is covered.`,
  },
  {
    match: /spring\s*ai/i,
    text: `## Spring AI

Spring AI gives Spring applications one API for many AI models, so your service code stays the same when the provider changes.

\`\`\`java
@Service
class AnswerService {
    private final ChatClient chatClient;

    AnswerService(ChatClient.Builder builder) {
        this.chatClient = builder.build();
    }

    String ask(String question) {
        return chatClient.prompt().user(question).call().content();
    }
}
\`\`\`

| Piece | What it does |
| --- | --- |
| \`ChatModel\` | Talks to one provider |
| \`ChatClient\` | Fluent API on top of a model |
| \`VectorStore\` | Stores and searches embeddings |`,
  },
  {
    match: /spring\s*boot/i,
    text: `## Your first Spring Boot endpoint

Spring Boot configures Spring for you based on the libraries in your project. A small API needs one class:

\`\`\`java
@RestController
@RequestMapping("/api/hello")
class HelloController {

    @GetMapping
    String hello(@RequestParam(defaultValue = "world") String name) {
        return "Hello, " + name;
    }
}
\`\`\`

Learn it in this order:

1. Controllers and request mapping
2. Services and dependency injection
3. Spring Data JPA and transactions
4. Validation and exception handling
5. Testing`,
  },
  {
    match: /\brag\b/i,
    text: `## Retrieval-augmented generation (RAG)

RAG lets a model answer from *your* documents instead of only its training data.

1. **Prepare**: split documents into chunks and store an embedding for each.
2. **Retrieve**: embed the question and find the closest chunks.
3. **Generate**: send the question and those chunks to the model.

\`\`\`java
List<Document> matches = vectorStore.similaritySearch(question);
\`\`\`

> If the answers are wrong, look at the retrieved chunks first. Retrieval is the usual cause.`,
  },
];

export function getMockReply(message, provider) {
  const name = provider === 'GEMINI' ? 'Gemini' : 'Ollama';
  const text =
    REPLIES.find((reply) => reply.match.test(message))?.text ??
    'This is a sample answer, so it does not depend on what you asked. Run the Spring Boot backend and use `npm run dev` to get real replies.';
  return `${text}\n\n*Demo reply. ${name} was selected but not called.*`;
}
