function randomBetween(min,max) {
    var number = Math.floor(Math.random()*(max-min+1)+min);
    return number !== 0 ? number : 0.5;
}

var tl = gsap.timeline({repeat:-1});

for(var i = 0; i <= 10; i++){
  gsap.to(".bubble" + i, {
    x: randomBetween(12, 15) * (randomBetween(-1, 1)),
    y: randomBetween(12, 15) * (randomBetween(-1, 1)),
    duration: randomBetween(1, 1.5),
    repeat:-1,
    yoyo:true,
    ease:"elastic.out(1, 0.5)"
  });
}
