import React, { useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Link,
  useParams,
  useNavigate,
  useLocation,
} from "react-router-dom";

/*
  Party Menu Selection App
  - Single-file React app (paste into src/App.jsx or src/index.jsx)
  - Uses React Router for the Ingredient detail "screen" (route)
  - Functional components + hooks

  To run locally:
  1. npx create-react-app party-menu-app
  2. cd party-menu-app
  3. npm install react-router-dom
  4. Replace src/App.js with this file (or paste into src/index.jsx and adjust)
  5. npm start
*/

const CATEGORIES = ["STARTER", "MAIN COURSE", "DESSERT", "SIDES"];

// --- mock data (subset) ---
const mockDishes = [
  {
    id: 1,
    name: "Kadhai Paneer 1",
    description:
      "Paneer cubes in spicy onion gravy with onions and capsicum cubes.",
    image: null,
    mealType: "MAIN COURSE",
    type: "VEG",
    ingredients: [
      { name: "Paneer", quantity: "200g" },
      { name: "Onion", quantity: "2 large" },
      { name: "Capsicum", quantity: "1 large" },
    ],
  },
  {
    id: 2,
    name: "Kadhai Paneer 2",
    description: "Same delicious gravy, slightly different spice.",
    image: null,
    mealType: "MAIN COURSE",
    type: "VEG",
    ingredients: [
      { name: "Paneer", quantity: "250g" },
      { name: "Tomato", quantity: "2" },
    ],
  },
  {
    id: 11,
    name: "Chicken Tikka",
    description: "Grilled boneless chicken in smoky spices.",
    image: null,
    mealType: "STARTER",
    type: "NON-VEG",
    ingredients: [
      { name: "Chicken", quantity: "300g" },
      { name: "Yogurt", quantity: "100g" },
    ],
  },
  {
    id: 12,
    name: "Spring Rolls",
    description: "Crispy veg spring rolls with sweet chili sauce.",
    image: null,
    mealType: "STARTER",
    type: "VEG",
    ingredients: [
      { name: "Cabbage", quantity: "100g" },
      { name: "Carrot", quantity: "50g" },
    ],
  },
  {
    id: 21,
    name: "Gulab Jamun",
    description: "Classic syrupy Indian dessert.",
    image: null,
    mealType: "DESSERT",
    type: "VEG",
    ingredients: [
      { name: "Milk solids", quantity: "150g" },
      { name: "Sugar syrup", quantity: "100ml" },
    ],
  },
  {
    id: 31,
    name: "French Fries",
    description: "Crispy salted potato fries.",
    image: null,
    mealType: "SIDES",
    type: "VEG",
    ingredients: [
      { name: "Potato", quantity: "300g" },
      { name: "Salt", quantity: "to taste" },
    ],
  },
  {
    id: 32,
    name: "Masala Papad",
    description: "Crunchy papad topped with tangy masala.",
    image: null,
    mealType: "SIDES",
    type: "VEG",
    ingredients: [
      { name: "Papad", quantity: "4 pcs" },
      { name: "Tomato", quantity: "1" },
    ],
  },
];

function useQuery() {
  return new URLSearchParams(useLocation().search);
}

function AppShell() {
  // App-level state
  const [activeCategory, setActiveCategory] = useState("MAIN COURSE");
  const [searchTerm, setSearchTerm] = useState("");
  const [veg, setVeg] = useState(true);
  const [nonVeg, setNonVeg] = useState(true);
  const [selectedIds, setSelectedIds] = useState(new Set());

  // Derived counts per category
  const countsByCategory = useMemo(() => {
    const map = {};
    CATEGORIES.forEach((c) => (map[c] = 0));
    mockDishes.forEach((d) => {
      if (selectedIds.has(d.id)) map[d.mealType] = (map[d.mealType] || 0) + 1;
    });
    return map;
  }, [selectedIds]);

  const totalSelected = selectedIds.size;

  // Filtering logic used by DishList
  function filterDishes(dishes) {
    return dishes.filter((d) => {
      // category
      if (d.mealType !== activeCategory) return false;
      // veg/non-veg toggles
      if (!veg && d.type === "VEG") return false;
      if (!nonVeg && d.type === "NON-VEG") return false;
      // search within the selected meal category
      if (searchTerm.trim() !== "") {
        const s = searchTerm.toLowerCase();
        if (!d.name.toLowerCase().includes(s)) return false;
      }
      return true;
    });
  }

  function toggleSelect(id) {
    setSelectedIds((prev) => {
      const copy = new Set(prev);
      if (copy.has(id)) copy.delete(id);
      else copy.add(id);
      return copy;
    });
  }

  return (
    <div className="app-container">
      <header className="header">
        <h1>Party Menu Selection</h1>
        <p className="muted">Choose dishes for your party — quick and simple.</p>
      </header>

      <Filters
        activeCategory={activeCategory}
        setActiveCategory={setActiveCategory}
        countsByCategory={countsByCategory}
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        veg={veg}
        setVeg={setVeg}
        nonVeg={nonVeg}
        setNonVeg={setNonVeg}
      />

      <main>
        <Routes>
          <Route
            path="/"
            element={
              <DishList
                dishes={filterDishes(mockDishes)}
                selectedIds={selectedIds}
                onToggleSelect={toggleSelect}
              />
            }
          />
          <Route path="/ingredient/:id" element={<IngredientDetail />} />
        </Routes>
      </main>

      <footer className="footer">
        <div className="summary">
          <div>Total selected: <strong>{totalSelected}</strong></div>
          <div className="per-category">
            {CATEGORIES.map((c) => (
              <span key={c} className="cat-count">
                {c}: {countsByCategory[c] || 0}
              </span>
            ))}
          </div>
        </div>
        <div>
          <button
            className="continue"
            onClick={() => alert(`Continue clicked — ${totalSelected} items selected`)}
          >
            Continue
          </button>
        </div>
      </footer>

      <style>{`
        :root{ --accent:#2563eb }
        .app-container{ max-width:1100px; margin:20px auto; padding:16px; font-family:Inter,Arial,Helvetica,sans-serif }
        .header h1{ margin:0 0 4px }
        .muted{ color:#6b7280; margin:0 0 12px }
        .filters{ display:flex; gap:12px; align-items:center; flex-wrap:wrap; margin-bottom:16px }
        .tabs{ display:flex; gap:8px }
        .tab{ padding:8px 12px; border-radius:8px; border:1px solid #e5e7eb; cursor:pointer }
        .tab.active{ background:var(--accent); color:white; box-shadow:0 4px 10px rgba(37,99,235,0.12) }
        .search{ flex:1; min-width:220px }
        input[type="text"]{ padding:8px 10px; width:100%; border:1px solid #e5e7eb; border-radius:8px }
        .toggles{ display:flex; gap:8px; align-items:center }
        .dish-list{ display:flex; flex-wrap:wrap; gap:12px; margin-top:8px }
        .dish-card{ flex:1 1 260px; background:#fff; padding:12px; border-radius:10px; box-shadow:0 1px 4px rgba(0,0,0,0.06); border:1px solid #f3f4f6 }
        .dish-card h3{ margin:0 0 6px; font-size:18px }
        .dish-card p{ margin:0 0 8px; color:#374151 }
        .dish-actions{ display:flex; gap:8px; align-items:center; margin-top:8px }
        .btn{ padding:8px 10px; border-radius:8px; border:1px solid #e5e7eb; cursor:pointer; background:white }
        .btn.primary{ background:var(--accent); color:white; border-color:transparent }
        .selected-badge{ display:inline-block; padding:4px 8px; background:#ecfdf5; color:#065f46; border-radius:999px; font-size:12px }
        .footer{ display:flex; justify-content:space-between; align-items:center; margin-top:18px; padding-top:12px; border-top:1px dashed #e5e7eb }
        .cat-count{ margin-left:8px; color:#374151 }
        .continue{ padding:10px 14px; border-radius:8px; border:none; background:var(--accent); color:white; cursor:pointer }
      `}</style>
    </div>
  );
}

function Filters({
  activeCategory,
  setActiveCategory,
  countsByCategory,
  searchTerm,
  setSearchTerm,
  veg,
  setVeg,
  nonVeg,
  setNonVeg,
}) {
  return (
    <div className="filters">
      <div className="tabs" role="tablist" aria-label="Meal categories">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            role="tab"
            aria-selected={activeCategory === c}
            className={`tab ${activeCategory === c ? "active" : ""}`}
            onClick={() => setActiveCategory(c)}
          >
            {c} <span style={{ marginLeft: 8, opacity: 0.85 }}>({countsByCategory[c] || 0})</span>
          </button>
        ))}
      </div>

      <div className="search">
        <input
          type="text"
          placeholder={`Search ${activeCategory}...`}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          aria-label="Search dishes"
        />
      </div>

      <div className="toggles">
        <label>
          <input
            type="checkbox"
            checked={veg}
            onChange={(e) => setVeg(e.target.checked)}
          />{' '}
          Veg
        </label>
        <label>
          <input
            type="checkbox"
            checked={nonVeg}
            onChange={(e) => setNonVeg(e.target.checked)}
          />{' '}
          Non-Veg
        </label>
      </div>
    </div>
  );
}

function DishList({ dishes, selectedIds, onToggleSelect }) {
  if (!dishes.length) {
    return <div className="muted">No dishes found for this filter/search.</div>;
  }

  return (
    <div className="dish-list">
      {dishes.map((d) => (
        <DishCard
          key={d.id}
          dish={d}
          isSelected={selectedIds.has(d.id)}
          onToggleSelect={() => onToggleSelect(d.id)}
        />
      ))}
    </div>
  );
}

function DishCard({ dish, isSelected, onToggleSelect }) {
  const navigate = useNavigate();
  return (
    <div className="dish-card">
      <h3>{dish.name}</h3>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <div style={{ flex: 1 }}>
          <p>{dish.description}</p>
          <div className="dish-actions">
            <button
              className={`btn ${isSelected ? '' : 'primary'}`}
              onClick={onToggleSelect}
            >
              {isSelected ? 'Remove' : 'Add'}
            </button>

            <button
              className="btn"
              onClick={() => navigate(`/ingredient/${dish.id}`)}
              aria-label={`View ingredients for ${dish.name}`}
            >
              Ingredient
            </button>

            {isSelected && <span className="selected-badge">Added</span>}
          </div>
        </div>
        <div style={{ width: 110, height: 70, background: '#fff7ed', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid #f3e8ff' }}>
          <div style={{ fontSize:12, color:'#7c3aed' }}>{dish.type}</div>
        </div>
      </div>
    </div>
  );
}

function IngredientDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dish = mockDishes.find((d) => String(d.id) === String(id));

  if (!dish) {
    return (
      <div>
        <p>Dish not found.</p>
        <button onClick={() => navigate(-1)}>Go back</button>
      </div>
    );
  }

  return (
    <div style={{ padding: 8 }}>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
        <div>
          <h2 style={{ margin: 0 }}>{dish.name}</h2>
          <p style={{ margin: '6px 0' }}>{dish.description}</p>
        </div>
        <div>
          <button className="btn" onClick={() => navigate(-1)}>Back</button>
        </div>
      </div>

      <section style={{ marginTop:12 }}>
        <h3>Ingredients</h3>
        <ul>
          {dish.ingredients.map((ing, i) => (
            <li key={i}>{ing.name} — {ing.quantity}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AppShell />
    </Router>
  );
}

// If you want to use this file directly as index (only if not using CRA default index), uncomment below:
// const root = createRoot(document.getElementById('root'));
// root.render(<App />);
