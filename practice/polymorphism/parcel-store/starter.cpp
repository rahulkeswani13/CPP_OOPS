#include <cstdlib>
#include <iostream>
#include <map>
#include <memory>
#include <optional>
#include <string>
#include <vector>

void require(bool condition, const std::string& exercise, const std::string& message) {
    if (!condition) {
        std::cerr << "FAIL: " << exercise << ": " << message << '\n';
        std::exit(1);
    }
}

int band_fee(int weight) {
    if (weight <= 0) return 0;
    if (weight <= 5) return 4;
    return 9;
}

// Project D interface (frozen): record a parcel, look up its band fee with
// absence reported, count the records. Factories return unique_ptr to this
// base; every reader borrows through a reference to this base.
struct IParcelStore {
    virtual void put(int id, int weight) = 0;
    virtual std::optional<int> fee_for(int id) const = 0;
    virtual std::size_t size() const = 0;
    virtual ~IParcelStore() = default;
};

struct Record {
    int id;
    int weight;
};

struct VectorStore : IParcelStore {
    static int alive;
    std::vector<Record> rows;
    VectorStore() { ++alive; }
    ~VectorStore() override { --alive; }
    void put(int id, int weight) override { rows.push_back(Record{id, weight}); }
    // TODO: weight 5 must cost 4, not 9. The hand-rolled band below lets 5
    // slip into the top band; reuse band_fee instead and keep the loop.
    std::optional<int> fee_for(int id) const override {
        for (const Record& row : rows) {
            if (row.id == id) {
                if (row.weight <= 0) return 0;
                if (row.weight < 5) return 4;
                return 9;
            }
        }
        return std::nullopt;
    }
    std::size_t size() const override { return rows.size(); }
};
int VectorStore::alive = 0;

struct MapStore : IParcelStore {
    static int alive;
    std::map<int, int> weights;
    MapStore() { ++alive; }
    // TODO: every constructor increment needs its destructor decrement, or
    // the store outlives its owner on paper. Add the missing line.
    ~MapStore() override {}
    void put(int id, int weight) override { weights[id] = weight; }
    std::optional<int> fee_for(int id) const override {
        auto found = weights.find(id);
        if (found == weights.end()) return std::nullopt;
        return band_fee(found->second);
    }
    std::size_t size() const override { return weights.size(); }
};
int MapStore::alive = 0;

void check_store(IParcelStore& store, const std::string& name) {
    store.put(1, 0);
    store.put(2, 5);
    store.put(3, 6);
    require(store.fee_for(1).value_or(-1) == 0, "parcel-store", name + ": weight 0 ships for 0");
    require(store.fee_for(2).value_or(-1) == 4, "parcel-store", name + ": weight 5 stays in band 4");
    require(store.fee_for(3).value_or(-1) == 9, "parcel-store", name + ": weight 6 leaves the band at 9");
    require(!store.fee_for(99).has_value(), "parcel-store", name + ": unknown id reports absence");
    require(store.size() == 3, "parcel-store", name + ": three records stored");
}

void run_parcel_store() {
    {
        auto first = std::make_unique<VectorStore>();
        check_store(*first, "vector");
        auto second = std::make_unique<MapStore>();
        check_store(*second, "map");
        require(VectorStore::alive == 1, "parcel-store", "one vector store lives inside its scope");
        require(MapStore::alive == 1, "parcel-store", "one map store lives inside its scope");
    }
    require(VectorStore::alive == 0, "parcel-store", "vector store dies whole through the base owner");
    require(MapStore::alive == 0, "parcel-store", "map store dies whole through the base owner");
}

int main() {
    run_parcel_store();
    std::cout << "PASS: parcel-store\n";
    return 0;
}
