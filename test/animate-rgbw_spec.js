var should = require("should");
var helper = require("node-red-node-test-helper");

var sutNode = require("../animate-rgbw.js");

helper.init(require.resolve('node-red'));

describe('animate-rgbw Node', function () {

  beforeEach(function (done) {
      helper.startServer(done);
  });

  afterEach(function (done) {
      helper.unload();
      helper.stopServer(done);
  });

  it('should be loaded', function (done) {
    var flow = [{ id: "n1", type: "animate-rgbw", name: "animate-rgbw" }];
    helper.load(sutNode, flow, function () {
      var n1 = helper.getNode("n1");
      n1.should.have.property('name', 'animate-rgbw');
      done();
    });
  });

  it('should output messages to RGBW outputs after receive message for rainbow', function (done) {
    var flow = [
        { id:"f1", type:"tab", label:"Test flow"},
        { id: "n1", z:"f1", type: "animate-rgbw", animationType: "R",
          whiteLevel : 50, 
          name: "animate-rgbw",wires:[["n2"],[],[],[]] },
        { id: "n2", z:"f1", type: "helper" }
      ];
    helper.load(sutNode, flow, function () {
      try
      {          
      var n2 = helper.getNode("n2");
      var n1 = helper.getNode("n1");

      var msgNo = 0;
      n2.on("input", function (msg) {
        try
        {
          msgNo++;
          msg.should.have.property('payload').within(0,100);
          
          if(msgNo==1)
          {
            n1.receive({ payload: "STOP" });

            done();
          }
        }
        catch(err)
        {
          done(err);
        }
      });

      n1.receive({ payload: "randomdata" });

    }
      catch(err)
      {
        done(err);
      }  
    });
  });

  it('should start and stop with the messages from the example flow', function (done) {
    var flow = require("../examples/animate-flow-basic.json")
      .map(n => n.type === "debug" || n.type === "inject" ? { ...n, type: "helper" } : n);
    helper.load(sutNode, flow, function () {
      var animate = helper.getNode("a1b2c3d4e5f60004");
      var last = {}, count = 0;
      ["5", "6", "7", "8"].forEach(function (i) {
        helper.getNode("a1b2c3d4e5f6000" + i).on("input", function (msg) {
          last[i] = msg.payload;
          count++;
        });
      });
      animate.receive({ payload: "START" });
      setTimeout(function () {
        try {
          count.should.be.above(4);
          (last["5"] + last["6"] + last["7"]).should.be.above(0);
        } catch (err) { return done(err); }
        animate.receive({ payload: "STOP" });
        setTimeout(function () {
          var stoppedAt = count;
          setTimeout(function () {
            try {
              last.should.eql({ "5": 0, "6": 0, "7": 0, "8": 0 });
              count.should.equal(stoppedAt);
              done();
            } catch (err) { done(err); }
          }, 250);
        }, 250);
      }, 400);
    });
  });
});
