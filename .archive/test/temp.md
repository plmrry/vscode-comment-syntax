# Temp1

Lorem ipsum dolor sit amet, consectetur adipiscing elit. Lorem ipsum dolor sit amet,
consectetur adipiscing elit. Lorem ipsum dolor sit amet, consectetur adipiscing elit.
Lorem ipsum dolor sit amet, consectetur adipiscing elit. Lorem ipsum dolor
sit amet, consectetur adipiscing elit.

```rust
use std::collections::HashMap;

fn summarize(values: &[i32]) -> HashMap<&'static str, i32> {
    let mut summary = HashMap::new();
    summary.insert("count", values.len() as i32);
    summary.insert("total", values.iter().sum());
    summary.insert("largest", *values.iter().max().unwrap_or(&0));
    summary
}

fn main() {
    let values = [3, 5, 8, 13];
    let summary = summarize(&values);

    for (label, value) in &summary {
        println!("{label}: {value}");
    }
}
```

# Temp1

Lorem ipsum dolor sit amet, consectetur adipiscing elit. Lorem ipsum dolor sit amet,
consectetur adipiscing elit. Lorem ipsum dolor sit amet, consectetur adipiscing elit.
Lorem ipsum dolor sit amet, consectetur adipiscing elit. Lorem ipsum dolor
sit amet, consectetur adipiscing elit.
