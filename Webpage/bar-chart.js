// Get namespace in scope of file
;(function() {

var margin = {top: 10, right: 30, bottom: 20, left: 50},
width = 2000 - margin.left - margin.right,
height = 400 - margin.top - margin.bottom;

var svg = d3.select("#bar_chart")
    .append("svg")
        .attr("width", width + margin.left + margin.right)
        .attr("height", height + margin.top + margin.bottom)
    .append("g")
        .attr("transform", "translate(" + margin.left + "," + margin.top + ")");

d3.csv("../Export_Data/character_info.csv", function(csv) {
    // Convert csv to objects and numeric data
	for (var i = 0; i < csv.length; i++) {
		csv[i]["Total Words"] = Number(csv[i]["Total Words"]);
		csv[i]["Total Lines"] = Number(csv[i]["Total Lines"]);
		csv[i]["Average Line Length"] = Number(csv[i]["Average Line Length"]);
		csv[i]["Positive Lines %"] = Number(csv[i]["Positive Lines %"]);
		csv[i]["Negative Lines %"] = Number(csv[i]["Negative Lines %"]);
		csv[i]["Readability"] = Number(csv[i]["Readability"]);
		csv[i]["Character Words"] = csv[i]["Character Words"].replace("[", "").replace("]", "").split(', ');
		csv[i]["Character Words"].forEach(function(item, index, arr) {arr[index] = item.slice(1, -1)});
	}

    var groups = d3.map(csv, function(d) { return(d["Character"])}).keys();
    var subgroups = ["Positive Lines %", "Negative Lines %"];

    var x = d3.scaleBand()
        .domain(groups)
        .range([0, width])
        .padding([0.2]);
    svg.append("g")
        .attr("transform", "translate(0," + height + ")")
        .call(d3.axisBottom(x).tickSizeOuter(0));

    var y = d3.scaleLinear()
        .domain([-100, 100])
        .range([height, 0]);
    svg.append("g")
        .call(d3.axisLeft(y));

    // var color = d3.scaleOrdinal()
    //     .domain(subgroups)
    //     .range(["#0be21d", "#ff0101"]);

    var stackedData = d3.stack()
        .keys(subgroups)(csv);

    svg.append("g")
        .selectAll("rect")
        .data(csv)
        .enter()
        .append("rect")
            .attr("x", function(d) { return x(d["Character"]) })
            .attr("y", function(d) { return y(d["Positive Lines %"]) })
            .attr("height", function(d) { return y(d["Positive Lines %"]) })
            .attr("width", x.bandwidth())
            .attr("fill", "#0be21d");

    svg.append("g")
    .selectAll("rect")
    .data(csv)
    .enter()
    .append("rect")
        .attr("x", function(d) { return x(d["Character"]) })
        .attr("y", function(d) { return y(0) })
        .attr("height", function(d) { return y(d["Negative Lines %"] * 4) })
        .attr("width", x.bandwidth())
        .attr("fill", "#ff0101");




        // .enter().append("g")
        //     .attr("fill", function(d) { return color(d.key)} )
        //     .selectAll("rect")
        //     .data(function(d) {return d})
        //     .enter().append("rect")
        //         .attr("x", function(d) { return x(d.data.group) })
        //         .attr("y", function(d) { return y(d[1]) })
        //         .attr("height", function(d) { return Math.abs(y(d[0]) - y(d[1])) })
        //         .attr("width", x.bandwidth());

    console.log(stackedData);
    console.log(groups);
    console.log(subgroups);
});

})();