const numbers = [3, 5, 8, 13];
const total = numbers.reduce((sum, number) => sum + number, 0);

const _rust = /* rust */ `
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
`;

const report = `Processed ${numbers.length} values with a total of ${total}.`;
console.log(report);

const _cpp = /* cpp */ `
int double_value(int value) {
    return value * 2;
}

int main() {
    return double_value(21);
}
`;
