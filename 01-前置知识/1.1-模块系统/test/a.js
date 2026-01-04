let a = 1;
const addA = () => {
  a++;
};
module.exports.a = a;
module.exports.addA = addA;
console.log(this);