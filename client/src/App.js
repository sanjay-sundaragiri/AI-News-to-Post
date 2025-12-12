import { useState } from "react";

function App() {
  const [topic, setTopic] = useState("");
  const [articles, setArticles] = useState([]);
  const [selected, setSelected] = useState([]);
  const [generated, setGenerated] = useState(null);

  const URL= process.env.URL
  const fetchArticles = async () => {
    try {
      
      const res = await fetch(
        `http://localhost:5000/?topic=${encodeURIComponent(topic)}`
      );

      if (!res.ok) {
        throw new Error("Failed to fetch articles");
      }

      const data = await res.json();
      setArticles(data.slice(0, 5));
      setSelected([]);
      setGenerated(null);
    } catch (err) {
      console.error("Error:", err);
      alert("Failed to fetch articles");
    }
  };

  const handleFetch = () => {
    if (!topic.trim()) {
      alert("Please enter a topic");
      return;
    }
    fetchArticles();
  };

  const handleSelect = (id) => {
    if (selected.includes(id)) {
      setSelected(selected.filter((x) => x !== id));
    } else {
      if (selected.length >= 6) {
        alert("Only 5 articles can be selected");
        return;
      }
      setSelected([...selected, id]);
    }
  };


  const generateIdeas = async () => {
    // Include article metadata so the backend can use titles and descriptions
    const selectedArticles = articles
      .filter((art) => selected.includes(art.id))
      .map((art) => ({
        id: art.id,
        title: art.title,
        description: art.description ?? art.snippet ?? "",
      }));

    if (selectedArticles.length<3) {
      alert("Please select at least three articles.");
      return;
    }

    try {
      const res = await fetch("http://localhost:5000/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ selectedArticles ,topic}),
      });

      if (!res.ok) {
        throw new Error("Failed to generate ideas");
      }

      const data = await res.json();
      setGenerated(data);
    } catch (err) {
      console.error("Generate error:", err);
      alert("Failed to generate ideas");
    }
  };

  

  return (
    <div className="container py-5">
      <div className="text-center mb-4">
        <p className="text-uppercase text-muted mb-1 fw-semibold">
          Inspire fast
        </p>
        <h1 className="fw-bold">AI Post Generator</h1>
        <p className="text-secondary">
          Articles, Hooks, Captions, and an Image prompt.
        </p>
      </div>

      <div className="d-flex align-items-center gap-3 col-md-8 col-lg-6 mx-auto mb-4">
        <input
          type="text"
          className="form-control w-85"
          placeholder="Pick a Trend / Topic"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
        />
        <button className="btn btn-primary w-50 fs-5" onClick={handleFetch}>
          Fetch Articles 
        </button>
      </div>

      <div className="row justify-content-center">
        <div className="col-lg-10">
          {generated ? (
            <div className="card shadow-sm border-0">
              <div className="card-body">
                <div className="d-flex align-items-center justify-content-between mb-3">
                  <div>
                    {/* <p className="text-uppercase text-muted mb-1 fw-semibold">
                      Generator Output
                    </p> */}
                    <h4 className="mb-0">Content Idea</h4>
                  </div>
                  <span className="badge bg-success-subtle text-success border border-success-subtle">
                    Ready
                  </span>
                </div>

                <div className="mb-3">
                  <strong>Hooks</strong>
                  <ul className="list-group list-group-flush mt-2">
                    {(generated.hooks || []).map((hook, idx) => (
                      <li
                        key={idx}
                        className="list-group-item px-0 d-flex align-items-start"
                      >
                        <span className="badge bg-primary-subtle text-primary me-2">
                          {idx + 1}
                        </span>
                        <span>{hook}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mb-3">
                  <strong>Caption</strong>
                  <div className="alert alert-primary mt-2 mb-0" role="alert">
                    {generated.caption || "—"}
                  </div>
                </div>

                <div>
                  <strong>Image prompt</strong>
                  <div className="p-3 border rounded bg-light mt-2">
                    {generated.image_prompt || "—"}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <>
            {selected.length > 0 && (
              <div className="d-flex justify-content-between align-items-center mb-3">
                <div>
                
                  <p className="text-uppercase text-muted mb-1 fw-semibold">
                    Articles
                  </p>
                  <h5 className="mb-0">Tap to select (up to 5)</h5>
                </div>
               
                  <span className="badge bg-secondary-subtle text-secondary">
                    {selected.length} selected
                  </span>
                
              </div>
              )}

              <div className="row row-cols-1 row-cols-md-2 g-3">
                {articles.map((art) => {
                  const isSelected = selected.includes(art.id);
                  return (
                    <div className="col" key={art.id}>
                      <div
                        className={`card h-100 shadow-sm border-0 ${
                          isSelected ? "border border-primary" : ""
                        }`}
                        style={{ cursor: "pointer" }}
                        onClick={() => handleSelect(art.id)}
                      >
                        <div className="card-body">
                          <div className="d-flex justify-content-between mb-2">
                            <span className="badge bg-light text-secondary border">
                              {art.source || "Source"}
                            </span>
                            {isSelected && (
                              <span className="badge bg-primary text-white">
                                Selected
                              </span>
                            )}
                          </div>
                          <h5 className="card-title">{art.title}</h5>
                          <p className="card-text text-secondary">
                            {art.snippet}
                          </p>
                        </div>
                        <div className="card-footer bg-white border-0">
                          <a
                            href={art.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-outline-primary btn-sm"
                            onClick={(e) => e.stopPropagation()}
                          >
                            Read Full Article
                          </a>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="d-flex align-items-center justify-content-center">
                {articles.length > 0 && (
                  <button
                    className="btn btn-success w-50 m-3 fs-2 "
                    onClick={generateIdeas}
                  >
                    Generate Ideas
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
