var margin2 = {top: 10, right: 30, bottom: 20, left: 25},
width2 = 800 - margin2.left - margin2.right,
height2 = 450 - margin2.top - margin2.bottom;

// Get namespace in scope of file
;(function() {

var svg = d3.select("#word_cloud")
    .append("svg")
        .attr("width", width2 + margin.left + margin.right)
        .attr("height", height2 + margin.top + margin.bottom)
        .classed("cloud", true)
    .append("g")
        .attr("transform", "translate(" + margin.left + "," + margin.top + ")");

})();

function makeWordCloud(words) {

    var svg = d3.select("#word_cloud").select(".cloud").select("g");
    svg.selectAll(".cloud_entry").remove(); // Remove the old graph

    // Constructs a new cloud layout instance. It run an algorithm to find the position of words that suits your requirements
    // Wordcloud features that are different from one word to the other must be here
    var layout = d3.layout.cloud()
    .size([width, height])
    .words(words.map(function(d, i) { return {text: d, size: 50 - (i * 2)}; }))
    .padding(5)        //space between words
    .rotate(function() { return ~~(Math.random() * 2) * 90; })
    .fontSize(function(d) { return d.size; })      // font size of words
    .on("end", draw);
    layout.start();

    // This function takes the output of 'layout' above and draw the words
    // Wordcloud features that are THE SAME from one word to the other can be here
    function draw(words) {
    svg
        .append("g")
            .attr("transform", "translate(" + layout.size()[0] / 2 + "," + layout.size()[1] / 2 + ")")
            .classed("cloud_entry", true)
        .selectAll("text")
            .data(words)
        .enter().append("text")
            .style("font-size", function(d) { return d.size; })
            .style("fill", "#69b3a2")
            .attr("text-anchor", "middle")
            .style("font-family", "Impact")
            .attr("transform", function(d) {
            return "translate(" + [d.x, d.y] + ")rotate(" + d.rotate + ")";
            })
            .text(function(d) { return d.text; });
    }
}