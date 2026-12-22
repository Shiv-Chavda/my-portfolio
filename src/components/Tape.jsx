const words = ['Flutter', 'Node.js', 'React', 'FastAPI', 'PostgreSQL', 'RAG', 'Neo4j', 'WebSockets', 'Docker', 'Redis'];

export default function Tape() {
  return (
    <div className="tape-clip" aria-hidden="true">
      <div className="tape">
        <div className="tape-track">
          {[0, 1].map((copy) => (
            <div className="tape-set" key={copy}>
              {words.map((w) => (
                <span key={w}>{w}</span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
