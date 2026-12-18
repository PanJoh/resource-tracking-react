const list = $`ls -la`;
const dir = $.sync`pwd`;

const out1 = await $`echo ${list}`;
const out2 = await $`echo ${dir};`

console.log(out1.stdout);
console.log(out2.stdout);