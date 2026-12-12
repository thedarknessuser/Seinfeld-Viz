// Get namespace in scope of file
;(function() {

var margin = {top: 10, right: 30, bottom: 20, left: 50},
width = 1000 - margin.left - margin.right,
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
		csv[i]["Positive Lines %"] = Number(csv[i]["Positive Lines %"]) / 100;
		csv[i]["Negative Lines %"] = Number(csv[i]["Negative Lines %"]) / 100;
		csv[i]["Readability"] = Number(csv[i]["Readability"]);
		csv[i]["Character Words"] = csv[i]["Character Words"].replace("[", "").replace("]", "").split(', ');
		csv[i]["Character Words"].forEach(function(item, index, arr) {arr[index] = item.slice(1, -1)});
        csv[i]["Character"] = csv[i]["Character"].slice(0, 1) + csv[i]["Character"].slice(1).toLowerCase();
	}

    var groups = d3.map(csv, function(d) { return(d["Character"])}).keys();
    groups = ["Jerry", "George", "Kramer", "Elaine", "Carol", "Babu", "Nina", "Jackie", "Soup nazi"];
    var subgroups = ["Positive Lines %", "Negative Lines %"];

    // Make axis

    var x = d3.scaleBand()
        .domain(groups)
        .range([0, width])
        .padding([0.2]);
    svg.append("g")
        .attr("transform", "translate(0," + height + ")")
        .call(d3.axisBottom(x).tickSizeOuter(0));

    var y = d3.scaleLinear()
        .domain([-0.5, 0.5])
        .range([height, 0]);
    svg.append("g")
        .call(d3.axisLeft(y).ticks(4, ".0%").tickSizeOuter(0).tickSizeInner(0)).select(".domain").remove(); // Remove the left domain line

    // Make reference lines

    var linespots = [0.4, 0.2, 0, -0.2, -0.4];
    svg.append("g")
        .selectAll("path")
        .data(linespots)
        .enter()
        .append("path")
            .attr("stroke", "#aaaaaa")
            .attr("fill", "none")
            .attr("stroke-dasharray", "0 6 0")
            .attr("d", function(d) {
                return "M0 " + y(d).toString() + " " + width.toString() + " " + y(d).toString(); 
            });

    var stackedData = d3.stack()
        .keys(subgroups)(csv);

    svg.append("g")
        .selectAll("rect")
        .data(csv)
        .enter()
        .append("rect")
            .attr("x", function(d) { return x(d["Character"]) })
            .attr("y", function(d) { return y(d["Positive Lines %"]) })
            .attr("rx", 10)
            .attr("height", function(d) { return y(0) - y(d["Positive Lines %"])})
            .attr("width", x.bandwidth())
            .attr("fill", function(d) {
                // Hide data elements not in the group
                var inset = false;
                groups.forEach(function(item) { if (item === d["Character"]) { inset = true } });
                if (inset) {return "#6ddd76"} else {return "None"}
            })

    svg.append("g")
    .selectAll("rect")
    .data(csv)
    .enter()
    .append("rect")
        .attr("x", function(d) { return x(d["Character"]) })
        .attr("y", function(d) { return y(0) })
        .attr("rx", 10)
        .attr("height", function(d) { return y(0) - y(d["Negative Lines %"]) })
        .attr("width", x.bandwidth())
        .attr("fill", function(d) {
            // Hide data elements not in the group
            var inset = false;
            groups.forEach(function(item) { if (item === d["Character"]) { inset = true } });
            if (inset) {return "#ff5d5d"} else {return "None"}
        });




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