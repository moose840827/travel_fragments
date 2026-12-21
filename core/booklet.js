/* Bundled QRCode for JavaScript, (c) 2009 Kazuhiko Arase, MIT; node port from qrcode-terminal. See assets/vendor/qr-LICENSE.txt. */
const TFLocalQR=(()=>{const mods={'QR8bitByte':function(module,exports,require){
var QRMode = require('./QRMode');

function QR8bitByte(data) {
	this.mode = QRMode.MODE_8BIT_BYTE;
	this.data = data;
}

QR8bitByte.prototype = {

	getLength : function() {
		return this.data.length;
	},
	
	write : function(buffer) {
		for (var i = 0; i < this.data.length; i++) {
			// not JIS ...
			buffer.put(this.data.charCodeAt(i), 8);
		}
	}
};

module.exports = QR8bitByte;

},'QRBitBuffer':function(module,exports,require){
function QRBitBuffer() {
	this.buffer = [];
	this.length = 0;
}

QRBitBuffer.prototype = {

	get : function(index) {
		var bufIndex = Math.floor(index / 8);
		return ( (this.buffer[bufIndex] >>> (7 - index % 8) ) & 1) == 1;
	},
	
	put : function(num, length) {
		for (var i = 0; i < length; i++) {
			this.putBit( ( (num >>> (length - i - 1) ) & 1) == 1);
		}
	},
	
	getLengthInBits : function() {
		return this.length;
	},
	
	putBit : function(bit) {
	
		var bufIndex = Math.floor(this.length / 8);
		if (this.buffer.length <= bufIndex) {
			this.buffer.push(0);
		}
	
		if (bit) {
			this.buffer[bufIndex] |= (0x80 >>> (this.length % 8) );
		}
	
		this.length++;
	}
};

module.exports = QRBitBuffer;

},'QRErrorCorrectLevel':function(module,exports,require){
module.exports = {
	L : 1,
	M : 0,
	Q : 3,
	H : 2
};


},'QRMaskPattern':function(module,exports,require){
module.exports = {
	PATTERN000 : 0,
	PATTERN001 : 1,
	PATTERN010 : 2,
	PATTERN011 : 3,
	PATTERN100 : 4,
	PATTERN101 : 5,
	PATTERN110 : 6,
	PATTERN111 : 7
};

},'QRMath':function(module,exports,require){
var QRMath = {

	glog : function(n) {
	
		if (n < 1) {
			throw new Error("glog(" + n + ")");
		}
		
		return QRMath.LOG_TABLE[n];
	},
	
	gexp : function(n) {
	
		while (n < 0) {
			n += 255;
		}
	
		while (n >= 256) {
			n -= 255;
		}
	
		return QRMath.EXP_TABLE[n];
	},
	
	EXP_TABLE : new Array(256),
	
	LOG_TABLE : new Array(256)

};
	
for (var i = 0; i < 8; i++) {
	QRMath.EXP_TABLE[i] = 1 << i;
}
for (var i = 8; i < 256; i++) {
	QRMath.EXP_TABLE[i] = QRMath.EXP_TABLE[i - 4]
		^ QRMath.EXP_TABLE[i - 5]
		^ QRMath.EXP_TABLE[i - 6]
		^ QRMath.EXP_TABLE[i - 8];
}
for (var i = 0; i < 255; i++) {
	QRMath.LOG_TABLE[QRMath.EXP_TABLE[i] ] = i;
}

module.exports = QRMath;

},'QRMode':function(module,exports,require){
module.exports = {
    MODE_NUMBER :       1 << 0,
    MODE_ALPHA_NUM :    1 << 1,
    MODE_8BIT_BYTE :    1 << 2,
    MODE_KANJI :        1 << 3
};

},'QRPolynomial':function(module,exports,require){
var QRMath = require('./QRMath');

function QRPolynomial(num, shift) {
	if (num.length === undefined) {
		throw new Error(num.length + "/" + shift);
	}

	var offset = 0;

	while (offset < num.length && num[offset] === 0) {
		offset++;
	}

	this.num = new Array(num.length - offset + shift);
	for (var i = 0; i < num.length - offset; i++) {
		this.num[i] = num[i + offset];
	}
}

QRPolynomial.prototype = {

	get : function(index) {
		return this.num[index];
	},
	
	getLength : function() {
		return this.num.length;
	},
	
	multiply : function(e) {
	
		var num = new Array(this.getLength() + e.getLength() - 1);
	
		for (var i = 0; i < this.getLength(); i++) {
			for (var j = 0; j < e.getLength(); j++) {
				num[i + j] ^= QRMath.gexp(QRMath.glog(this.get(i) ) + QRMath.glog(e.get(j) ) );
			}
		}
	
		return new QRPolynomial(num, 0);
	},
	
	mod : function(e) {
	
		if (this.getLength() - e.getLength() < 0) {
			return this;
		}
	
		var ratio = QRMath.glog(this.get(0) ) - QRMath.glog(e.get(0) );
	
		var num = new Array(this.getLength() );
		
		for (var i = 0; i < this.getLength(); i++) {
			num[i] = this.get(i);
		}
		
		for (var x = 0; x < e.getLength(); x++) {
			num[x] ^= QRMath.gexp(QRMath.glog(e.get(x) ) + ratio);
		}
	
		// recursive call
		return new QRPolynomial(num, 0).mod(e);
	}
};

module.exports = QRPolynomial;

},'QRRSBlock':function(module,exports,require){
var QRErrorCorrectLevel = require('./QRErrorCorrectLevel');

function QRRSBlock(totalCount, dataCount) {
	this.totalCount = totalCount;
	this.dataCount  = dataCount;
}

QRRSBlock.RS_BLOCK_TABLE = [

	// L
	// M
	// Q
	// H

	// 1
	[1, 26, 19],
	[1, 26, 16],
	[1, 26, 13],
	[1, 26, 9],
	
	// 2
	[1, 44, 34],
	[1, 44, 28],
	[1, 44, 22],
	[1, 44, 16],

	// 3
	[1, 70, 55],
	[1, 70, 44],
	[2, 35, 17],
	[2, 35, 13],

	// 4		
	[1, 100, 80],
	[2, 50, 32],
	[2, 50, 24],
	[4, 25, 9],
	
	// 5
	[1, 134, 108],
	[2, 67, 43],
	[2, 33, 15, 2, 34, 16],
	[2, 33, 11, 2, 34, 12],
	
	// 6
	[2, 86, 68],
	[4, 43, 27],
	[4, 43, 19],
	[4, 43, 15],
	
	// 7		
	[2, 98, 78],
	[4, 49, 31],
	[2, 32, 14, 4, 33, 15],
	[4, 39, 13, 1, 40, 14],
	
	// 8
	[2, 121, 97],
	[2, 60, 38, 2, 61, 39],
	[4, 40, 18, 2, 41, 19],
	[4, 40, 14, 2, 41, 15],
	
	// 9
	[2, 146, 116],
	[3, 58, 36, 2, 59, 37],
	[4, 36, 16, 4, 37, 17],
	[4, 36, 12, 4, 37, 13],
	
	// 10		
	[2, 86, 68, 2, 87, 69],
	[4, 69, 43, 1, 70, 44],
	[6, 43, 19, 2, 44, 20],
	[6, 43, 15, 2, 44, 16],

	// 11
	[4, 101, 81],
	[1, 80, 50, 4, 81, 51],
	[4, 50, 22, 4, 51, 23],
	[3, 36, 12, 8, 37, 13],

	// 12
	[2, 116, 92, 2, 117, 93],
	[6, 58, 36, 2, 59, 37],
	[4, 46, 20, 6, 47, 21],
	[7, 42, 14, 4, 43, 15],

	// 13
	[4, 133, 107],
	[8, 59, 37, 1, 60, 38],
	[8, 44, 20, 4, 45, 21],
	[12, 33, 11, 4, 34, 12],

	// 14
	[3, 145, 115, 1, 146, 116],
	[4, 64, 40, 5, 65, 41],
	[11, 36, 16, 5, 37, 17],
	[11, 36, 12, 5, 37, 13],

	// 15
	[5, 109, 87, 1, 110, 88],
	[5, 65, 41, 5, 66, 42],
	[5, 54, 24, 7, 55, 25],
	[11, 36, 12],

	// 16
	[5, 122, 98, 1, 123, 99],
	[7, 73, 45, 3, 74, 46],
	[15, 43, 19, 2, 44, 20],
	[3, 45, 15, 13, 46, 16],

	// 17
	[1, 135, 107, 5, 136, 108],
	[10, 74, 46, 1, 75, 47],
	[1, 50, 22, 15, 51, 23],
	[2, 42, 14, 17, 43, 15],

	// 18
	[5, 150, 120, 1, 151, 121],
	[9, 69, 43, 4, 70, 44],
	[17, 50, 22, 1, 51, 23],
	[2, 42, 14, 19, 43, 15],

	// 19
	[3, 141, 113, 4, 142, 114],
	[3, 70, 44, 11, 71, 45],
	[17, 47, 21, 4, 48, 22],
	[9, 39, 13, 16, 40, 14],

	// 20
	[3, 135, 107, 5, 136, 108],
	[3, 67, 41, 13, 68, 42],
	[15, 54, 24, 5, 55, 25],
	[15, 43, 15, 10, 44, 16],

	// 21
	[4, 144, 116, 4, 145, 117],
	[17, 68, 42],
	[17, 50, 22, 6, 51, 23],
	[19, 46, 16, 6, 47, 17],

	// 22
	[2, 139, 111, 7, 140, 112],
	[17, 74, 46],
	[7, 54, 24, 16, 55, 25],
	[34, 37, 13],

	// 23
	[4, 151, 121, 5, 152, 122],
	[4, 75, 47, 14, 76, 48],
	[11, 54, 24, 14, 55, 25],
	[16, 45, 15, 14, 46, 16],

	// 24
	[6, 147, 117, 4, 148, 118],
	[6, 73, 45, 14, 74, 46],
	[11, 54, 24, 16, 55, 25],
	[30, 46, 16, 2, 47, 17],

	// 25
	[8, 132, 106, 4, 133, 107],
	[8, 75, 47, 13, 76, 48],
	[7, 54, 24, 22, 55, 25],
	[22, 45, 15, 13, 46, 16],

	// 26
	[10, 142, 114, 2, 143, 115],
	[19, 74, 46, 4, 75, 47],
	[28, 50, 22, 6, 51, 23],
	[33, 46, 16, 4, 47, 17],

	// 27
	[8, 152, 122, 4, 153, 123],
	[22, 73, 45, 3, 74, 46],
	[8, 53, 23, 26, 54, 24],
	[12, 45, 15, 28, 46, 16],

	// 28
	[3, 147, 117, 10, 148, 118],
	[3, 73, 45, 23, 74, 46],
	[4, 54, 24, 31, 55, 25],
	[11, 45, 15, 31, 46, 16],

	// 29
	[7, 146, 116, 7, 147, 117],
	[21, 73, 45, 7, 74, 46],
	[1, 53, 23, 37, 54, 24],
	[19, 45, 15, 26, 46, 16],

	// 30
	[5, 145, 115, 10, 146, 116],
	[19, 75, 47, 10, 76, 48],
	[15, 54, 24, 25, 55, 25],
	[23, 45, 15, 25, 46, 16],

	// 31
	[13, 145, 115, 3, 146, 116],
	[2, 74, 46, 29, 75, 47],
	[42, 54, 24, 1, 55, 25],
	[23, 45, 15, 28, 46, 16],

	// 32
	[17, 145, 115],
	[10, 74, 46, 23, 75, 47],
	[10, 54, 24, 35, 55, 25],
	[19, 45, 15, 35, 46, 16],

	// 33
	[17, 145, 115, 1, 146, 116],
	[14, 74, 46, 21, 75, 47],
	[29, 54, 24, 19, 55, 25],
	[11, 45, 15, 46, 46, 16],

	// 34
	[13, 145, 115, 6, 146, 116],
	[14, 74, 46, 23, 75, 47],
	[44, 54, 24, 7, 55, 25],
	[59, 46, 16, 1, 47, 17],

	// 35
	[12, 151, 121, 7, 152, 122],
	[12, 75, 47, 26, 76, 48],
	[39, 54, 24, 14, 55, 25],
	[22, 45, 15, 41, 46, 16],

	// 36
	[6, 151, 121, 14, 152, 122],
	[6, 75, 47, 34, 76, 48],
	[46, 54, 24, 10, 55, 25],
	[2, 45, 15, 64, 46, 16],

	// 37
	[17, 152, 122, 4, 153, 123],
	[29, 74, 46, 14, 75, 47],
	[49, 54, 24, 10, 55, 25],
	[24, 45, 15, 46, 46, 16],

	// 38
	[4, 152, 122, 18, 153, 123],
	[13, 74, 46, 32, 75, 47],
	[48, 54, 24, 14, 55, 25],
	[42, 45, 15, 32, 46, 16],

	// 39
	[20, 147, 117, 4, 148, 118],
	[40, 75, 47, 7, 76, 48],
	[43, 54, 24, 22, 55, 25],
	[10, 45, 15, 67, 46, 16],

	// 40
	[19, 148, 118, 6, 149, 119],
	[18, 75, 47, 31, 76, 48],
	[34, 54, 24, 34, 55, 25],
	[20, 45, 15, 61, 46, 16]
];

QRRSBlock.getRSBlocks = function(typeNumber, errorCorrectLevel) {
	
	var rsBlock = QRRSBlock.getRsBlockTable(typeNumber, errorCorrectLevel);
	
	if (rsBlock === undefined) {
		throw new Error("bad rs block @ typeNumber:" + typeNumber + "/errorCorrectLevel:" + errorCorrectLevel);
	}

	var length = rsBlock.length / 3;
	
	var list = [];
	
	for (var i = 0; i < length; i++) {

		var count = rsBlock[i * 3 + 0];
		var totalCount = rsBlock[i * 3 + 1];
		var dataCount  = rsBlock[i * 3 + 2];

		for (var j = 0; j < count; j++) {
			list.push(new QRRSBlock(totalCount, dataCount) );	
		}
	}
	
	return list;
};

QRRSBlock.getRsBlockTable = function(typeNumber, errorCorrectLevel) {

	switch(errorCorrectLevel) {
	case QRErrorCorrectLevel.L :
		return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 0];
	case QRErrorCorrectLevel.M :
		return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 1];
	case QRErrorCorrectLevel.Q :
		return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 2];
	case QRErrorCorrectLevel.H :
		return QRRSBlock.RS_BLOCK_TABLE[(typeNumber - 1) * 4 + 3];
	default :
		return undefined;
	}
};

module.exports = QRRSBlock;

},'QRUtil':function(module,exports,require){
var QRMode = require('./QRMode');
var QRPolynomial = require('./QRPolynomial');
var QRMath = require('./QRMath');
var QRMaskPattern = require('./QRMaskPattern');

var QRUtil = {

    PATTERN_POSITION_TABLE : [
        [],
        [6, 18],
        [6, 22],
        [6, 26],
        [6, 30],
        [6, 34],
        [6, 22, 38],
        [6, 24, 42],
        [6, 26, 46],
        [6, 28, 50],
        [6, 30, 54],        
        [6, 32, 58],
        [6, 34, 62],
        [6, 26, 46, 66],
        [6, 26, 48, 70],
        [6, 26, 50, 74],
        [6, 30, 54, 78],
        [6, 30, 56, 82],
        [6, 30, 58, 86],
        [6, 34, 62, 90],
        [6, 28, 50, 72, 94],
        [6, 26, 50, 74, 98],
        [6, 30, 54, 78, 102],
        [6, 28, 54, 80, 106],
        [6, 32, 58, 84, 110],
        [6, 30, 58, 86, 114],
        [6, 34, 62, 90, 118],
        [6, 26, 50, 74, 98, 122],
        [6, 30, 54, 78, 102, 126],
        [6, 26, 52, 78, 104, 130],
        [6, 30, 56, 82, 108, 134],
        [6, 34, 60, 86, 112, 138],
        [6, 30, 58, 86, 114, 142],
        [6, 34, 62, 90, 118, 146],
        [6, 30, 54, 78, 102, 126, 150],
        [6, 24, 50, 76, 102, 128, 154],
        [6, 28, 54, 80, 106, 132, 158],
        [6, 32, 58, 84, 110, 136, 162],
        [6, 26, 54, 82, 110, 138, 166],
        [6, 30, 58, 86, 114, 142, 170]
    ],

    G15 : (1 << 10) | (1 << 8) | (1 << 5) | (1 << 4) | (1 << 2) | (1 << 1) | (1 << 0),
    G18 : (1 << 12) | (1 << 11) | (1 << 10) | (1 << 9) | (1 << 8) | (1 << 5) | (1 << 2) | (1 << 0),
    G15_MASK : (1 << 14) | (1 << 12) | (1 << 10)    | (1 << 4) | (1 << 1),

    getBCHTypeInfo : function(data) {
        var d = data << 10;
        while (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G15) >= 0) {
            d ^= (QRUtil.G15 << (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G15) ) );    
        }
        return ( (data << 10) | d) ^ QRUtil.G15_MASK;
    },

    getBCHTypeNumber : function(data) {
        var d = data << 12;
        while (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G18) >= 0) {
            d ^= (QRUtil.G18 << (QRUtil.getBCHDigit(d) - QRUtil.getBCHDigit(QRUtil.G18) ) );    
        }
        return (data << 12) | d;
    },

    getBCHDigit : function(data) {

        var digit = 0;

        while (data !== 0) {
            digit++;
            data >>>= 1;
        }

        return digit;
    },

    getPatternPosition : function(typeNumber) {
        return QRUtil.PATTERN_POSITION_TABLE[typeNumber - 1];
    },

    getMask : function(maskPattern, i, j) {
        
        switch (maskPattern) {
            
        case QRMaskPattern.PATTERN000 : return (i + j) % 2 === 0;
        case QRMaskPattern.PATTERN001 : return i % 2 === 0;
        case QRMaskPattern.PATTERN010 : return j % 3 === 0;
        case QRMaskPattern.PATTERN011 : return (i + j) % 3 === 0;
        case QRMaskPattern.PATTERN100 : return (Math.floor(i / 2) + Math.floor(j / 3) ) % 2 === 0;
        case QRMaskPattern.PATTERN101 : return (i * j) % 2 + (i * j) % 3 === 0;
        case QRMaskPattern.PATTERN110 : return ( (i * j) % 2 + (i * j) % 3) % 2 === 0;
        case QRMaskPattern.PATTERN111 : return ( (i * j) % 3 + (i + j) % 2) % 2 === 0;

        default :
            throw new Error("bad maskPattern:" + maskPattern);
        }
    },

    getErrorCorrectPolynomial : function(errorCorrectLength) {

        var a = new QRPolynomial([1], 0);

        for (var i = 0; i < errorCorrectLength; i++) {
            a = a.multiply(new QRPolynomial([1, QRMath.gexp(i)], 0) );
        }

        return a;
    },

    getLengthInBits : function(mode, type) {

        if (1 <= type && type < 10) {

            // 1 - 9

            switch(mode) {
            case QRMode.MODE_NUMBER     : return 10;
            case QRMode.MODE_ALPHA_NUM  : return 9;
            case QRMode.MODE_8BIT_BYTE  : return 8;
            case QRMode.MODE_KANJI      : return 8;
            default :
                throw new Error("mode:" + mode);
            }

        } else if (type < 27) {

            // 10 - 26

            switch(mode) {
            case QRMode.MODE_NUMBER     : return 12;
            case QRMode.MODE_ALPHA_NUM  : return 11;
            case QRMode.MODE_8BIT_BYTE  : return 16;
            case QRMode.MODE_KANJI      : return 10;
            default :
                throw new Error("mode:" + mode);
            }

        } else if (type < 41) {

            // 27 - 40

            switch(mode) {
            case QRMode.MODE_NUMBER     : return 14;
            case QRMode.MODE_ALPHA_NUM  : return 13;
            case QRMode.MODE_8BIT_BYTE  : return 16;
            case QRMode.MODE_KANJI      : return 12;
            default :
                throw new Error("mode:" + mode);
            }

        } else {
            throw new Error("type:" + type);
        }
    },

    getLostPoint : function(qrCode) {
        
        var moduleCount = qrCode.getModuleCount();
        var lostPoint = 0;
        var row = 0; 
        var col = 0;

        
        // LEVEL1
        
        for (row = 0; row < moduleCount; row++) {

            for (col = 0; col < moduleCount; col++) {

                var sameCount = 0;
                var dark = qrCode.isDark(row, col);

                for (var r = -1; r <= 1; r++) {

                    if (row + r < 0 || moduleCount <= row + r) {
                        continue;
                    }

                    for (var c = -1; c <= 1; c++) {

                        if (col + c < 0 || moduleCount <= col + c) {
                            continue;
                        }

                        if (r === 0 && c === 0) {
                            continue;
                        }

                        if (dark === qrCode.isDark(row + r, col + c) ) {
                            sameCount++;
                        }
                    }
                }

                if (sameCount > 5) {
                    lostPoint += (3 + sameCount - 5);
                }
            }
        }

        // LEVEL2

        for (row = 0; row < moduleCount - 1; row++) {
            for (col = 0; col < moduleCount - 1; col++) {
                var count = 0;
                if (qrCode.isDark(row,     col    ) ) count++;
                if (qrCode.isDark(row + 1, col    ) ) count++;
                if (qrCode.isDark(row,     col + 1) ) count++;
                if (qrCode.isDark(row + 1, col + 1) ) count++;
                if (count === 0 || count === 4) {
                    lostPoint += 3;
                }
            }
        }

        // LEVEL3

        for (row = 0; row < moduleCount; row++) {
            for (col = 0; col < moduleCount - 6; col++) {
                if (qrCode.isDark(row, col) && 
                        !qrCode.isDark(row, col + 1) && 
                         qrCode.isDark(row, col + 2) && 
                         qrCode.isDark(row, col + 3) && 
                         qrCode.isDark(row, col + 4) && 
                        !qrCode.isDark(row, col + 5) && 
                         qrCode.isDark(row, col + 6) ) {
                    lostPoint += 40;
                }
            }
        }

        for (col = 0; col < moduleCount; col++) {
            for (row = 0; row < moduleCount - 6; row++) {
                if (qrCode.isDark(row, col) &&
                        !qrCode.isDark(row + 1, col) &&
                         qrCode.isDark(row + 2, col) &&
                         qrCode.isDark(row + 3, col) &&
                         qrCode.isDark(row + 4, col) &&
                        !qrCode.isDark(row + 5, col) &&
                         qrCode.isDark(row + 6, col) ) {
                    lostPoint += 40;
                }
            }
        }

        // LEVEL4
        
        var darkCount = 0;

        for (col = 0; col < moduleCount; col++) {
            for (row = 0; row < moduleCount; row++) {
                if (qrCode.isDark(row, col) ) {
                    darkCount++;
                }
            }
        }
        
        var ratio = Math.abs(100 * darkCount / moduleCount / moduleCount - 50) / 5;
        lostPoint += ratio * 10;

        return lostPoint;       
    }

};

module.exports = QRUtil;

},'index':function(module,exports,require){
//---------------------------------------------------------------------
// QRCode for JavaScript
//
// Copyright (c) 2009 Kazuhiko Arase
//
// URL: http://www.d-project.com/
//
// Licensed under the MIT license:
//   http://www.opensource.org/licenses/mit-license.php
//
// The word "QR Code" is registered trademark of 
// DENSO WAVE INCORPORATED
//   http://www.denso-wave.com/qrcode/faqpatent-e.html
//
//---------------------------------------------------------------------
// Modified to work in node for this project (and some refactoring)
//---------------------------------------------------------------------

var QR8bitByte = require('./QR8bitByte');
var QRUtil = require('./QRUtil');
var QRPolynomial = require('./QRPolynomial');
var QRRSBlock = require('./QRRSBlock');
var QRBitBuffer = require('./QRBitBuffer');

function QRCode(typeNumber, errorCorrectLevel) {
	this.typeNumber = typeNumber;
	this.errorCorrectLevel = errorCorrectLevel;
	this.modules = null;
	this.moduleCount = 0;
	this.dataCache = null;
	this.dataList = [];
}

QRCode.prototype = {
	
	addData : function(data) {
		var newData = new QR8bitByte(data);
		this.dataList.push(newData);
		this.dataCache = null;
	},
	
	isDark : function(row, col) {
		if (row < 0 || this.moduleCount <= row || col < 0 || this.moduleCount <= col) {
			throw new Error(row + "," + col);
		}
		return this.modules[row][col];
	},

	getModuleCount : function() {
		return this.moduleCount;
	},
	
	make : function() {
		// Calculate automatically typeNumber if provided is < 1
		if (this.typeNumber < 1 ){
			var typeNumber = 1;
			for (typeNumber = 1; typeNumber < 40; typeNumber++) {
				var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, this.errorCorrectLevel);

				var buffer = new QRBitBuffer();
				var totalDataCount = 0;
				for (var i = 0; i < rsBlocks.length; i++) {
					totalDataCount += rsBlocks[i].dataCount;
				}

				for (var x = 0; x < this.dataList.length; x++) {
					var data = this.dataList[x];
					buffer.put(data.mode, 4);
					buffer.put(data.getLength(), QRUtil.getLengthInBits(data.mode, typeNumber) );
					data.write(buffer);
				}
				if (buffer.getLengthInBits() <= totalDataCount * 8)
					break;
			}
			this.typeNumber = typeNumber;
		}
		this.makeImpl(false, this.getBestMaskPattern() );
	},
	
	makeImpl : function(test, maskPattern) {
		
		this.moduleCount = this.typeNumber * 4 + 17;
		this.modules = new Array(this.moduleCount);
		
		for (var row = 0; row < this.moduleCount; row++) {
			
			this.modules[row] = new Array(this.moduleCount);
			
			for (var col = 0; col < this.moduleCount; col++) {
				this.modules[row][col] = null;//(col + row) % 3;
			}
		}
	
		this.setupPositionProbePattern(0, 0);
		this.setupPositionProbePattern(this.moduleCount - 7, 0);
		this.setupPositionProbePattern(0, this.moduleCount - 7);
		this.setupPositionAdjustPattern();
		this.setupTimingPattern();
		this.setupTypeInfo(test, maskPattern);
		
		if (this.typeNumber >= 7) {
			this.setupTypeNumber(test);
		}
	
		if (this.dataCache === null) {
			this.dataCache = QRCode.createData(this.typeNumber, this.errorCorrectLevel, this.dataList);
		}
	
		this.mapData(this.dataCache, maskPattern);
	},

	setupPositionProbePattern : function(row, col)  {
		
		for (var r = -1; r <= 7; r++) {
			
			if (row + r <= -1 || this.moduleCount <= row + r) continue;
			
			for (var c = -1; c <= 7; c++) {
				
				if (col + c <= -1 || this.moduleCount <= col + c) continue;
				
				if ( (0 <= r && r <= 6 && (c === 0 || c === 6) ) || 
                     (0 <= c && c <= 6 && (r === 0 || r === 6) ) || 
                     (2 <= r && r <= 4 && 2 <= c && c <= 4) ) {
					this.modules[row + r][col + c] = true;
				} else {
					this.modules[row + r][col + c] = false;
				}
			}		
		}		
	},
	
	getBestMaskPattern : function() {
	
		var minLostPoint = 0;
		var pattern = 0;
	
		for (var i = 0; i < 8; i++) {
			
			this.makeImpl(true, i);
	
			var lostPoint = QRUtil.getLostPoint(this);
	
			if (i === 0 || minLostPoint >  lostPoint) {
				minLostPoint = lostPoint;
				pattern = i;
			}
		}
	
		return pattern;
	},
	
	createMovieClip : function(target_mc, instance_name, depth) {
	
		var qr_mc = target_mc.createEmptyMovieClip(instance_name, depth);
		var cs = 1;
	
		this.make();

		for (var row = 0; row < this.modules.length; row++) {
			
			var y = row * cs;
			
			for (var col = 0; col < this.modules[row].length; col++) {
	
				var x = col * cs;
				var dark = this.modules[row][col];
			
				if (dark) {
					qr_mc.beginFill(0, 100);
					qr_mc.moveTo(x, y);
					qr_mc.lineTo(x + cs, y);
					qr_mc.lineTo(x + cs, y + cs);
					qr_mc.lineTo(x, y + cs);
					qr_mc.endFill();
				}
			}
		}
		
		return qr_mc;
	},

	setupTimingPattern : function() {
		
		for (var r = 8; r < this.moduleCount - 8; r++) {
			if (this.modules[r][6] !== null) {
				continue;
			}
			this.modules[r][6] = (r % 2 === 0);
		}
	
		for (var c = 8; c < this.moduleCount - 8; c++) {
			if (this.modules[6][c] !== null) {
				continue;
			}
			this.modules[6][c] = (c % 2 === 0);
		}
	},
	
	setupPositionAdjustPattern : function() {
	
		var pos = QRUtil.getPatternPosition(this.typeNumber);
		
		for (var i = 0; i < pos.length; i++) {
		
			for (var j = 0; j < pos.length; j++) {
			
				var row = pos[i];
				var col = pos[j];
				
				if (this.modules[row][col] !== null) {
					continue;
				}
				
				for (var r = -2; r <= 2; r++) {
				
					for (var c = -2; c <= 2; c++) {
					
						if (Math.abs(r) === 2 || 
                            Math.abs(c) === 2 ||
                            (r === 0 && c === 0) ) {
							this.modules[row + r][col + c] = true;
						} else {
							this.modules[row + r][col + c] = false;
						}
					}
				}
			}
		}
	},
	
	setupTypeNumber : function(test) {
	
		var bits = QRUtil.getBCHTypeNumber(this.typeNumber);
        var mod;
	
		for (var i = 0; i < 18; i++) {
			mod = (!test && ( (bits >> i) & 1) === 1);
			this.modules[Math.floor(i / 3)][i % 3 + this.moduleCount - 8 - 3] = mod;
		}
	
		for (var x = 0; x < 18; x++) {
			mod = (!test && ( (bits >> x) & 1) === 1);
			this.modules[x % 3 + this.moduleCount - 8 - 3][Math.floor(x / 3)] = mod;
		}
	},
	
	setupTypeInfo : function(test, maskPattern) {
	
		var data = (this.errorCorrectLevel << 3) | maskPattern;
		var bits = QRUtil.getBCHTypeInfo(data);
        var mod;
	
		// vertical		
		for (var v = 0; v < 15; v++) {
	
			mod = (!test && ( (bits >> v) & 1) === 1);
	
			if (v < 6) {
				this.modules[v][8] = mod;
			} else if (v < 8) {
				this.modules[v + 1][8] = mod;
			} else {
				this.modules[this.moduleCount - 15 + v][8] = mod;
			}
		}
	
		// horizontal
		for (var h = 0; h < 15; h++) {
	
			mod = (!test && ( (bits >> h) & 1) === 1);
			
			if (h < 8) {
				this.modules[8][this.moduleCount - h - 1] = mod;
			} else if (h < 9) {
				this.modules[8][15 - h - 1 + 1] = mod;
			} else {
				this.modules[8][15 - h - 1] = mod;
			}
		}
	
		// fixed module
		this.modules[this.moduleCount - 8][8] = (!test);
	
	},
	
	mapData : function(data, maskPattern) {
		
		var inc = -1;
		var row = this.moduleCount - 1;
		var bitIndex = 7;
		var byteIndex = 0;
		
		for (var col = this.moduleCount - 1; col > 0; col -= 2) {
	
			if (col === 6) col--;
	
			while (true) {
	
				for (var c = 0; c < 2; c++) {
					
					if (this.modules[row][col - c] === null) {
						
						var dark = false;
	
						if (byteIndex < data.length) {
							dark = ( ( (data[byteIndex] >>> bitIndex) & 1) === 1);
						}
	
						var mask = QRUtil.getMask(maskPattern, row, col - c);
	
						if (mask) {
							dark = !dark;
						}
						
						this.modules[row][col - c] = dark;
						bitIndex--;
	
						if (bitIndex === -1) {
							byteIndex++;
							bitIndex = 7;
						}
					}
				}
								
				row += inc;
	
				if (row < 0 || this.moduleCount <= row) {
					row -= inc;
					inc = -inc;
					break;
				}
			}
		}
		
	}

};

QRCode.PAD0 = 0xEC;
QRCode.PAD1 = 0x11;

QRCode.createData = function(typeNumber, errorCorrectLevel, dataList) {
	
	var rsBlocks = QRRSBlock.getRSBlocks(typeNumber, errorCorrectLevel);
	
	var buffer = new QRBitBuffer();
	
	for (var i = 0; i < dataList.length; i++) {
		var data = dataList[i];
		buffer.put(data.mode, 4);
		buffer.put(data.getLength(), QRUtil.getLengthInBits(data.mode, typeNumber) );
		data.write(buffer);
	}

	// calc num max data.
	var totalDataCount = 0;
	for (var x = 0; x < rsBlocks.length; x++) {
		totalDataCount += rsBlocks[x].dataCount;
	}

	if (buffer.getLengthInBits() > totalDataCount * 8) {
		throw new Error("code length overflow. (" + 
            buffer.getLengthInBits() + 
            ">" +  
            totalDataCount * 8 + 
            ")");
	}

	// end code
	if (buffer.getLengthInBits() + 4 <= totalDataCount * 8) {
		buffer.put(0, 4);
	}

	// padding
	while (buffer.getLengthInBits() % 8 !== 0) {
		buffer.putBit(false);
	}

	// padding
	while (true) {
		
		if (buffer.getLengthInBits() >= totalDataCount * 8) {
			break;
		}
		buffer.put(QRCode.PAD0, 8);
		
		if (buffer.getLengthInBits() >= totalDataCount * 8) {
			break;
		}
		buffer.put(QRCode.PAD1, 8);
	}

	return QRCode.createBytes(buffer, rsBlocks);
};

QRCode.createBytes = function(buffer, rsBlocks) {

	var offset = 0;
	
	var maxDcCount = 0;
	var maxEcCount = 0;
	
	var dcdata = new Array(rsBlocks.length);
	var ecdata = new Array(rsBlocks.length);
	
	for (var r = 0; r < rsBlocks.length; r++) {

		var dcCount = rsBlocks[r].dataCount;
		var ecCount = rsBlocks[r].totalCount - dcCount;

		maxDcCount = Math.max(maxDcCount, dcCount);
		maxEcCount = Math.max(maxEcCount, ecCount);
		
		dcdata[r] = new Array(dcCount);
		
		for (var i = 0; i < dcdata[r].length; i++) {
			dcdata[r][i] = 0xff & buffer.buffer[i + offset];
		}
		offset += dcCount;
		
		var rsPoly = QRUtil.getErrorCorrectPolynomial(ecCount);
		var rawPoly = new QRPolynomial(dcdata[r], rsPoly.getLength() - 1);

		var modPoly = rawPoly.mod(rsPoly);
		ecdata[r] = new Array(rsPoly.getLength() - 1);
		for (var x = 0; x < ecdata[r].length; x++) {
            var modIndex = x + modPoly.getLength() - ecdata[r].length;
			ecdata[r][x] = (modIndex >= 0)? modPoly.get(modIndex) : 0;
		}

	}
	
	var totalCodeCount = 0;
	for (var y = 0; y < rsBlocks.length; y++) {
		totalCodeCount += rsBlocks[y].totalCount;
	}

	var data = new Array(totalCodeCount);
	var index = 0;

	for (var z = 0; z < maxDcCount; z++) {
		for (var s = 0; s < rsBlocks.length; s++) {
			if (z < dcdata[s].length) {
				data[index++] = dcdata[s][z];
			}
		}
	}

	for (var xx = 0; xx < maxEcCount; xx++) {
		for (var t = 0; t < rsBlocks.length; t++) {
			if (xx < ecdata[t].length) {
				data[index++] = ecdata[t][xx];
			}
		}
	}

	return data;

};

module.exports = QRCode;

},}; const cache={};function load(name){name=name.replace(/^\.\//,'');if(cache[name])return cache[name].exports;const mod={exports:{}};cache[name]=mod;mods[name](mod,mod.exports,load);return mod.exports}return load})();
// V97: shared vector print-cover system. Independent of digital-reader cover images.
(() => {
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const CJK='Noto Sans CJK TC, Noto Sans TC, PingFang TC, Microsoft JhengHei, sans-serif';
const LATIN='Arial, Helvetica, sans-serif';
const designs={
 hongkong:{title:'香港',subtitle:'秋',english:'HONG KONG',route:'中環・尖沙咀・迪士尼',polygon:'34,214 318,144 397,324 405,383 305,543 102,451 13,311',
  art:`<path d="M15 315 94 249 126 258 191 202 250 220 318 164 376 282" fill="none" stroke="#fff" stroke-width="5"/>
  <path d="M26 337H57V295H72V337H89V278H107V326H121V256H140V326H151V284H169V325H185V240H202V222H207V240H220V331H236V270H252V334H266V290H283V335H299V256H318V332H331V302H350V339H393L405 354 17 354Z" fill="#fff"/>
  <path d="M128 407 164 404 156 370 184 376 192 404 221 401 232 366 254 394 270 401 302 400 281 415 154 420Z" fill="#fff"/>
  <path d="M216 362V407M70 382 139 379M280 376 392 372M93 438 180 432 241 439 371 417M123 454 228 466 347 435" fill="none" stroke="#fff" stroke-width="5"/>`},
 bangkok:{title:'曼谷',subtitle:'海',english:'BANGKOK',route:'曼谷・沙美島',polygon:'35,214 318,144 389,289 408,377 305,543 100,451 13,311',
  art:`<path d="M14 329 70 284 116 307 178 238 246 263 309 216 391 310" fill="none" stroke="#fff" stroke-width="5"/>
  <path d="M160 348H174V327H183V309H192V287H201V264H208V246H214V221H219V200H224V224H229V249H235V265H243V288H252V309H262V328H270V348H286V363H146V348ZM91 352H102V333H110V314H117V299H124V285H130V299H136V314H143V333H151V352H160V363H82V352ZM280 352H289V333H296V314H303V299H310V285H316V299H322V314H329V333H337V352H346V363H271V352Z" fill="#fff"/>
  <path d="M195 312H249M189 329H256M182 347H264M202 290H242M210 267H234" stroke="currentColor" stroke-width="4"/>
  <path d="M29 380 152 390 252 376 396 366M63 430 158 421 231 431 366 399M102 450 196 459 350 421" fill="none" stroke="#fff" stroke-width="5"/>
  <path d="M132 401H260L287 391 271 410 163 418 139 413Z" fill="#fff"/><path d="M250 400 280 382M199 400V380L241 400M139 403 113 386" fill="none" stroke="#fff" stroke-width="4"/>`},
 kyushu:{title:'九州',subtitle:'冬',english:'KYUSHU',route:'福岡・熊本・阿蘇・高千穗',polygon:'36,214 314,144 405,364 305,543 101,452 13,311',
  art:`<path d="M13 312 123 264 164 265 242 210 268 214 282 208 360 250 380 259" fill="none" stroke="#fff" stroke-width="5"/>
  <path d="M164 265 242 210 268 214 282 208 359 250 290 224 295 248 277 231 244 263 254 232 205 260 220 242Z" fill="#fff"/>
  <path d="M42 368 95 346 108 328 145 306 221 288 318 288 352 304 381 308M95 346 121 340 188 368 292 363 349 343 405 363M99 451 179 413 262 403 298 404 405 365" stroke="#fff" stroke-width="6" fill="none"/>
  <path d="M201 342 225 331 266 325 304 328 323 335 315 342 285 352 251 351 211 348Z" fill="#fff"/>`},
 busan:{title:'釜山',subtitle:'春',english:'BUSAN',route:'韓國・釜山',polygon:'34,214 317,144 395,310 406,378 305,543 101,452 13,311',
  art:`<path d="M15 309 81 266 123 277 169 236 230 269 304 212 382 290" fill="none" stroke="#fff" stroke-width="5"/>
  <path d="M46 313 65 296 84 310V341H46ZM87 292 105 275 124 289V341H87ZM127 311 145 296 163 309V341H127ZM167 284 190 265 212 281V341H167ZM216 309 235 293 255 303V341H216ZM263 288 282 271 301 285V341H263ZM308 305 326 289 345 305V341H308Z" fill="#fff"/>
  <path d="M26 376H393M80 368V319H87V410M295 368V301H302V410M83 324Q191 393 298 306M83 325 27 368M298 306 393 368M117 343V376M155 355V376M193 358V376M231 348V376M269 330V376" fill="none" stroke="#fff" stroke-width="5"/>
  <path d="M96 435 158 421 214 432 280 412 354 404M129 462 215 469 330 434M29 390H74M308 391H391" fill="none" stroke="#fff" stroke-width="5"/>`},
 generic:{title:'',subtitle:'旅',english:'TRAVEL',route:'',polygon:'34,214 318,144 396,328 405,377 305,543 101,452 13,311',
  art:`<path d="M25 345 110 247 154 299 240 219 373 318 400 363M67 396 175 365 218 390 391 358M106 453 241 434 363 408" fill="none" stroke="#fff" stroke-width="8"/><circle cx="307" cy="239" r="19" fill="#fff"/>`}
};
const LOGO_POINTS='2,24 27,12 40,2 53,11 78,24 56,19 42,12 31,19';
/* One identifier per layer (Moose): bookshelf home = mountain+sun brand
   logo; inside a book = volume colour block only (cover info box, reader
   header). Exception: the booklet back cover keeps the brand mountain+sun
   logo, consistent with the bookshelf brand mark — do not replace it with
   the volume block. */
const logoPolygon=()=>`<polygon points="${LOGO_POINTS}" fill="currentColor"/>`;
/* Brand mark mother graphic = LOGO_POINTS polygon, identical on bookshelf,
   booklet back cover and brand favicon; only colour/size change. */
const logoMarkup=()=>`<svg viewBox="0 0 80 28" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${logoPolygon()}</svg>`;
const seasonOf=start=>{const m=Number(String(start||'').match(/^\d{4}[-/.](\d{1,2})/)?.[1])||12;return m>=3&&m<=5?{name:'春',cut:12.5}:m>=6&&m<=8?{name:'夏',cut:37.5}:m>=9&&m<=11?{name:'秋',cut:62.5}:{name:'冬',cut:87.5}};
function urlFor(shelf,id){
 try{const u=new URL(shelf);if(u.protocol!=='https:'||u.username||u.password||/^(localhost|127\.|\[::1\]|0\.0\.0\.0)/i.test(u.hostname)||!id)return '';
 const p=new URL('reader/',u.href);p.search='?'+String(Math.max(1,Number(id)||1)).padStart(2,'0');p.hash='';return p.href;
 }catch{return ''}
}
function qrMatrix(url){
 if(!url||url.length>230)return null;
 try{const QR=TFLocalQR('index'),q=new QR(-1,TFLocalQR('QRErrorCorrectLevel').M);q.addData(url);q.make();return q.modules}catch{return null}
}
function qrArt(url){
 const m=qrMatrix(url);
 if(!m)return '<text x="358" y="525" text-anchor="end" font-family="'+CJK+'" font-size="12" fill="#222">網頁部署後產生 QR</text>';
 const n=m.length+8,scale=107/n;
 let d='';m.forEach((row,y)=>row.forEach((v,x)=>{if(v)d+='M'+(x+4)+' '+(y+4)+'h1v1h-1z'}));
 // Full four-module quiet zone. No logo overlays; office/phone cameras can scan.
 return '<g transform="translate(255 418) scale('+scale+')" shape-rendering="crispEdges"><rect width="'+n+'" height="'+n+'" fill="#fff"/><path d="'+d+'" fill="#171717"/></g>';
}
const word=(s,x,y,size,extra='')=>'<text x="'+x+'" y="'+y+'" font-family="'+CJK+'" font-size="'+size+'" font-weight="900" fill="#191919" '+extra+'>'+E(s)+'</text>';
function markup(data,back=false){
 const b=data.body||{}, key=Object.hasOwn(designs,data.coverKey)?data.coverKey:'generic',a=designs[key],ink=/^#[0-9a-f]{6}$/i.test(data.palette)?data.palette:'#1641a6';
 const raw=[1,3,5].map(i=>parseInt(ink.slice(i,i+2),16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
 const lum=.2126*raw[0]+.7152*raw[1]+.0722*raw[2],on=lum>.179?'#000000':'#fff';
 const title=a.title||Array.from(b.name||'旅行').slice(0,8).join(''),vol=String(data.vol||'01').slice(0,5),start=data.date(0),end=data.date(Math.max(0,data.days-1));
 const date=start.replaceAll('-','.')+'–'+(start.slice(0,4)===end.slice(0,4)?end.slice(5):end).replaceAll('-','.');
 const route=a.route||b.country||b.name||'旅行手冊',sub=Array.from((a.title||'旅行')+'・'+a.subtitle);
 const cutPct=seasonOf(start).cut/100,gapY=Math.round(592*cutPct-8.5),gapY2=gapY+17;
 const custom=/^data:image\/(png|jpeg|webp);base64,[a-z0-9+/=]+$/i.test(b.customCover||'')?b.customCover:'';
 let interior;
 if(back){
  interior=`<g fill="${ink}"><path d="M407 0H420V${gapY}H407ZM407 ${gapY2}H420V592H407Z"/></g><g transform="translate(150 303) scale(1.5)" color="${ink}">${logoPolygon()}</g>
  <g font-family="${LATIN}" font-weight="800" fill="#191919" font-size="24" letter-spacing="9"><text x="37" y="68">TRAVEL</text><text x="37" y="98">FRAGMENTS</text></g>
  ${word('旅 行 切 片',37,128,20,'letter-spacing="3"')}<rect x="37" y="143" width="65" height="5" fill="#191919"/>
  ${qrArt(data.readerURL)}<text x="309" y="549" text-anchor="middle" font-family="${LATIN}" font-weight="800" font-size="15" letter-spacing="5" fill="#191919">TRIP WEB</text>`;
 }else{
  const n=Array.from(title).length,sz=n<=2?122:n===3?88:n<=4?66:Math.min(56,270/n*1.07);
  const heading=word(title,30,166,sz,'letter-spacing="'+(n<=2?4:1)+'" stroke="#191919" stroke-width="'+(n<=2?1.1:.7)+'" paint-order="stroke"');
  const stamp=custom?'<defs><clipPath id="tf-custom-cover"><polygon points="'+a.polygon+'"/></clipPath></defs><image href="'+E(custom)+'" x="8" y="140" width="402" height="405" preserveAspectRatio="xMidYMid slice" clip-path="url(#tf-custom-cover)"/>':'<g color="'+ink+'">'+a.art+'</g>';
  const labelSize=a.english.length>8?22:27;
  /* English label runs parallel to the slice lower-right edge (computed per
     design, not a fixed angle), offset 12 inside the slice, always white (Moose). */
  const pts=a.polygon.split(' ').map(q=>q.split(',').map(Number)),vi=pts.findIndex(q=>q[0]===305&&q[1]===543),pv=pts[vi-1];
  const eAng=Math.atan2(543-pv[1],305-pv[0]),eDeg=(eAng*180/Math.PI-180).toFixed(1);
  const eMx=(pv[0]+305)/2,eMy=(pv[1]+543)/2,eNx=Math.sin(eAng),eNy=-Math.cos(eAng);
  const eX=(eMx-eNx*12).toFixed(1),eY=(eMy-eNy*12).toFixed(1);
  interior=`<path d="M0 0H13V${gapY}H0ZM0 ${gapY2}H13V592H0Z" fill="${ink}"/>
  <path d="M346 47V196" stroke="#191919" stroke-width="2"/>
  ${sub.map((s,i)=>word(s,376,76+i*36,30,'text-anchor="middle"')).join('')}
  <polygon points="${a.polygon}" fill="${ink}"/>${stamp}${heading}
  ${custom?'<path d="M293 541 408 376 399 427 305 543Z" fill="'+ink+'"/>':''}
  <text x="${eX}" y="${eY}" text-anchor="middle" font-family="${LATIN}" font-size="${labelSize}" font-weight="900" fill="#fff" letter-spacing=".5" transform="rotate(${eDeg} ${eX} ${eY})">${E(a.english)}</text>
  <rect x="14" y="504" width="286" height="74" fill="#fff"/>
  <rect x="20" y="510" width="62" height="62" fill="${ink}"/>
  <text x="51" y="552" text-anchor="middle" font-family="${LATIN}" font-size="${vol.length>3?22:34}" font-weight="800" fill="${on}">${E(vol)}</text>
  <rect x="82" y="510" width="212" height="62" fill="#fff" stroke="#191919" stroke-width="2"/>
  <text x="92" y="535" font-family="${LATIN}" font-weight="800" font-size="${date.length>22?14.5:17.5}" fill="#191919">${E(date)}</text>
  <path d="M92 543H284" stroke="#191919" stroke-width="1"/>
  ${word(Array.from(route).slice(0,15).join(''),92,563,Array.from(route).length>12?13:15.5)}`;
 }
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 592" class="tf-print-cover" width="100%" height="100%" role="img" aria-label="'+E((b.name||title)+(back?' 封底':' 封面'))+'"><rect width="420" height="592" fill="#fff"/>'+interior+'</svg>';
}
window.TFBookCover={markup,urlFor,qrMatrix,designs,logoPoints:LOGO_POINTS,logoMarkup,seasonOf};
})();

/* Dynamic reading edition and A4 landscape saddle-stitch imposition. Loaded only on demand. */
(() => {
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function spreads(n){if(n%4)throw Error('Page count must be divisible by four');return Array.from({length:n/2},(_,i)=>i%2===0?[n-i,i+1]:[i+1,n-i])}
/* Saddle-stitch creep (shingling): nested sheets wrap around the outer ones, so inner sheets protrude at the fore-edge and lose more when trimmed flush. Shift each sheet's content toward the spine by sheetIndex * (pi/2) * paper thickness (extra half-circumference per wrapped layer, per side). Assumes 80gsm office paper, 0.10mm thick; cover sheet (index 0) is the trim reference and does not move. */
const PAPER_MM=.10;
function creepMM(sheet){return +(sheet*Math.PI/2*PAPER_MM).toFixed(2)}
const chunks=(s,len=140)=>{let a=Array.from(String(s||'')),out=[];for(let i=0;i<a.length;i+=len)out.push(a.slice(i,i+len).join(''));return out};
function sections(data){
 const {body:b,days:N,base,alternatives,guides,plans,date,dayTitle,locations,stays=[],placeIndex=[],reference=''}=data,groups=[];
 const ink=/^#[0-9a-f]{6}$/i.test(data.palette)?data.palette:'#1641a6',design=TFBookCover.designs[Object.hasOwn(TFBookCover.designs,data.coverKey)?data.coverKey:'generic'];
 const daySum=(i,a)=>{const stay=stays.find(h=>i>=h.startDay&&i<h.endDay),res=a.filter(v=>/已(成功)?預約|已訂|已確認/.test((v.title||'')+(v.note||''))).length;return '<div class="daysum"><span>'+(a[0]?E(a[0].start||'')+' 出發':'')+'</span><span>'+a.length+' 站</span>'+(res?'<span>已預約 '+res+'</span>':'')+(stay?'<span>宿 '+E(stay.name)+'</span>':'')+'</div>'};
 const push=(key,title,blocks,sub='',kicker='')=>groups.push({key,title,sub,kicker,blocks:blocks.length?blocks:['<p>尚無資料。</p>']});
 const stripSym=t=>String(t||'').replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F□☐☑]/gu,'').replace(/\s{2,}/g,' ').trim();const inline=t=>E(stripSym(t)).replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/`([^`]+)`/g,'$1');
 const domainOf=u=>{try{return new URL(u).hostname.replace(/^www\./,'')}catch{return ''}};
 const qrSvg=u=>{const m=window.TFBookCover&&TFBookCover.qrMatrix(u);if(!m)return '';const n=m.length+8;let d='';m.forEach((row,y)=>row.forEach((v,x)=>{if(v)d+='M'+(x+4)+' '+(y+4)+'h1v1h-1z'}));return '<svg viewBox="0 0 '+n+' '+n+'" shape-rendering="crispEdges" aria-label="QR code"><rect width="'+n+'" height="'+n+'" fill="#fff"/><path d="'+d+'" fill="#171717"/></svg>'};
 const linkCard=(label,url)=>'<div class="qr-card">'+qrSvg(url)+'<div><b>'+inline(label||domainOf(url))+'</b><small>掃 QR 開啟 · '+E(domainOf(url))+'</small></div></div>';
 const URLRE=/https?:\/\/[^\s)）\]】」』>]+/g;
 function guideBlocks(src){
  const raw=String(src||'').split(/\n#{1,6}\s*實際花費/)[0].split('\n'),out=[];let i=0;
  const cells=l=>l.trim().replace(/^\|/,'').replace(/\|$/,'').split('|').map(c=>c.trim());
  while(i<raw.length){
   const line=raw[i].trim();i++;
   if(!line)continue;
   if(/^\|/.test(line)){const rows=[cells(line)];while(i<raw.length&&/^\s*\|/.test(raw[i])){const c=cells(raw[i]);i++;if(!c.every(x=>/^:?-{2,}:?$/.test(x)))rows.push(c)}
    const cols=Math.max(...rows.map(r=>r.length)),head=rows[0].join(' '),tpl=cols===2?'30mm 1fr':cols===3?(/預算|金額|價格|費用/.test(head)?'26mm 22mm 1fr':'30mm 1fr 1fr'):'repeat('+cols+',minmax(0,1fr))';
    rows.forEach((r,ri)=>{const urls=r.join(' ').match(URLRE)||[];out.push('<div class="'+(ri?'tbl-row':'tbl-head')+'" style="grid-template-columns:'+tpl+'">'+r.map(c=>'<span>'+inline(c.replace(URLRE,'').replace(/[：:]\s*$/,''))+'</span>').join('')+'</div>');urls.forEach(u=>out.push(linkCard(r[0],u)))});
    continue}
   if(/^(-{3,}|\*{3,})$/.test(line)){out.push('<div class="g-hr"></div>');continue}
   const h=line.match(/^(#{1,6})\s*(.+)$/);if(h){out.push('<h'+(h[1].length<=2?2:3)+' class="g-h">'+inline(h[2].replace(URLRE,''))+'</h'+(h[1].length<=2?2:3)+'>');(h[2].match(URLRE)||[]).forEach(u=>out.push(linkCard(h[2].replace(URLRE,'').replace(/[：:\-—]\s*$/,''),u)));continue}
   const urls=line.match(URLRE);
   if(urls){let label=line.replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(URLRE,'').replace(/^[-*•\d.、\s]+/,'').replace(/[：:—\-]\s*$/,'').trim();
    if(label)out.push(linkCard(label,urls[0]));else urls.forEach(u=>out.push(linkCard(domainOf(u),u)));
    urls.slice(label?1:0).forEach(u=>out.push(linkCard(domainOf(u),u)));continue}
   const li=line.match(/^[-*•]\s+(.+)$/)||line.match(/^\d+[.、)]\s*(.+)$/)||line.match(/^(\[[ xX]\]\s*.+)$/);
   if(li){const chk=/^\[[ xX]\]/.test(li[1]);out.push('<div class="g-li">'+(chk?'<span class="tick" aria-hidden="true"></span>':'<span class="dot" aria-hidden="true"></span>')+'<p>'+inline(li[1].replace(/^\[[ xX]\]\s*/,''))+'</p></div>');continue}
   if(/^>/.test(line)){out.push('<div class="g-quote">'+inline(line.replace(/^>\s*/,''))+'</div>');continue}
   chunks(line,150).forEach(x=>out.push('<p class="g-p">'+inline(x)+'</p>'));
  }
  return out;
 }
 const lines=v=>chunks(stripSym(v.note||'').replace(/\*\*/g,'').replace(URLRE,u=>'〈'+domainOf(u)+'〉')).map(E);
 const row=v=>{let raw=stripSym(v.note||'').replace(/\*\*/g,'').replace(URLRE,u=>'〈'+domainOf(u)+'〉');let n=raw.length>85?raw.slice(0,85)+'…':raw,loc=locations(v).map(l=>l.name).join(' ・ '),tag=/已(成功)?預約|已訂|已確認/.test((v.title||'')+(v.note||''))?'已預約':(/暫定|待確認|待搶|待釋出|待預約/.test((v.title||'')+(v.note||''))?'待確認':'');return ['<div class="item"><time>'+E(v.start||'待定')+(v.end?'–'+E(v.end):'')+'</time><div><b>'+E(v.title)+(tag?'<span class="tag">'+tag+'</span>':'')+'</b>'+(loc&&loc!==v.title?'<small>'+E(loc)+'</small>':'')+(n?'<p>'+E(n)+'</p>':'')+'</div></div>']};
 const bkCard=v=>{let raw=stripSym(v.note||'').replace(/\*\*/g,'').replace(URLRE,u=>'〈'+domainOf(u)+'〉');let n=raw.length>85?raw.slice(0,85)+'…':raw,loc=locations(v).map(l=>l.name).join(' ・ '),tag=/已(成功)?預約|已訂|已確認/.test((v.title||'')+(v.note||''))?'已預約':(/暫定|待確認|待搶|待釋出|待預約/.test((v.title||'')+(v.note||''))?'待確認':'');return '<div class="bkcard"><div class="bktime"><span class="bkd">DAY '+String((+v.day||0)+1).padStart(2,'0')+'</span>'+E(v.start||'待定')+(v.end?'–'+E(v.end):'')+'</div><div class="bkbody"><b>'+E(v.title)+(tag?'<span class="tag">'+tag+'</span>':'')+'</b>'+(loc&&loc!==v.title?'<small>'+E(loc)+'</small>':'')+(n?'<p>'+E(n)+'</p>':'')+'</div></div>'};
 const dayGroup=(d,extra='',top=false)=>'<div class="daygroup"'+(top?' style="margin-top:3.5mm"':'')+'><span>DAY '+String(d+1).padStart(2,'0')+'</span>'+E(date(d).slice(5))+'（'+'日一二三四五六'[new Date(date(d)+'T00:00:00').getDay()]+'）'+(extra?'　'+E(extra):'')+'</div>';
 const bkGroups=list=>{const out=[];let first=true;for(let d=0;d<N;d++){const a=list.filter(v=>+v.day===d).sort((x,y)=>String(x.start||'99').localeCompare(String(y.start||'99')));if(!a.length)continue;out.push(dayGroup(d,'',!first));first=false;a.forEach(v=>out.push(bkCard(v)))}return out};
 push('QUICK REFERENCE','每日速查',Array.from({length:N},(_,i)=>{const a=base.filter(x=>+x.day===i).sort((x,y)=>String(x.start||'99').localeCompare(String(y.start||'99'))),stay=stays.find(h=>i>=h.startDay&&i<h.endDay);return '<div class="quickrow"><strong>DAY '+String(i+1).padStart(2,'0')+' · '+E(date(i).slice(5))+'<small class="qpage" data-qday="'+i+'"></small></strong>'+E(dayTitle(i))+(a.length?'<br><span>'+E(a[0].start||'')+' '+E(a[0].title)+(a.length>1?' → '+E(a[a.length-1].start||'')+' '+E(a[a.length-1].title):'')+'</span>':'')+(stay?'<br><span class="qhotel">'+E(stay.name)+'</span>':'')+'</div>'}),'');
 for(let i=0;i<N;i++){const a=base.filter(x=>+x.day===i).sort((x,y)=>String(x.start||'99').localeCompare(String(y.start||'99'))),dn='DAY '+String(i+1).padStart(2,'0'),dt=dn+' · '+date(i).slice(5)+'（'+'日一二三四五六'[new Date(date(i)+'T00:00:00').getDay()]+'）';push(dn,dayTitle(i),[daySum(i,a),...a.flatMap(row)],'',dt+(plans[i]?'　A 主行程':''));if(plans[i])push(dn,plans[i].name,[...alternatives.filter(x=>+x.day===i).sort((x,y)=>String(x.start||'99').localeCompare(String(y.start||'99'))).flatMap(row)],'',dt)}
 const bookings=data.bookingRows||base.filter(x=>window.TFCompanion.isBooking(x)),deferred=[];const dpush=(k,t,bl,sub)=>deferred.push({key:k,title:t,sub:sub||'',blocks:bl.length?bl:['<p>尚無資料。</p>']});dpush('STAYS','住宿紀錄',stays.length?[...stays.flatMap(h=>['<div class="stay"><div class="d">'+E(date(h.startDay).slice(5))+' — '+E(date(h.endDay).slice(5))+'　'+(h.endDay-h.startDay)+' 晚</div><h3>'+E(h.name)+'</h3>'+(h.detail?'<p>'+E(h.detail)+'</p>':'')+(h.address?'<small>'+E(h.address)+'</small>':'')+'</div>']),...(data.bookingRows?bookings.filter(x=>window.TFCompanion.bookingKind(x)==='stay').flatMap(v=>row({...v,start:'D'+(+v.day+1)+' '+(v.start||'')})):[])]:bookings.filter(x=>window.TFCompanion.bookingKind(x)==='stay').flatMap(v=>row({...v,start:'D'+(+v.day+1)+' '+(v.start||'')})));dpush('BOOKINGS','交通與預約速查',bkGroups(bookings.filter(x=>window.TFCompanion.bookingKind(x)!=='stay')));
 for(let day=0;day<N;day++)for(const alt of [false,...(plans[day]?[true]:[])]){let a=(alt?alternatives:base).filter(v=>+v.day===day).sort((x,y)=>String(x.start||'99').localeCompare(String(y.start||'99'))),pts=a.flatMap((v,i)=>locations(v).map((l,j)=>({...l,stop:i+1,sub:j}))).filter(l=>l&&Array.isArray(l.coords)&&l.coords.length===2&&l.coords.every(Number.isFinite));if(!a.length)continue;let blocks=[];if(pts.length){let xs=pts.map(p=>p.coords[1]*Math.cos(pts[0].coords[0]*Math.PI/180)),ys=pts.map(p=>-p.coords[0]),scale=Math.max(.001,(Math.max(...xs)-Math.min(...xs))/140,(Math.max(...ys)-Math.min(...ys))/65),mx=(Math.max(...xs)+Math.min(...xs))/2,my=(Math.max(...ys)+Math.min(...ys))/2,xy=xs.map((x,i)=>[80+(x-mx)/scale,38+(ys[i]-my)/scale]);blocks.push('<div class="tilemap" data-pts="'+E(JSON.stringify(pts.map(p=>[p.coords[0],p.coords[1],p.stop,p.sub])))+'"><div class="mapwrap"><svg class="route-diagram" viewBox="0 0 160 76" width="100%" xmlns="http://www.w3.org/2000/svg"><rect width="160" height="76" rx="5" fill="#eaf0ed"/>'+xy.slice(1).map(([x,y],i)=>!pts[i+1].sub&&!pts[i].sub&&pts[i+1].stop===pts[i].stop+1?'<path d="M'+xy[i].join(' ')+' L'+x+' '+y+'" stroke="#53617d" stroke-width="1.1" stroke-dasharray="2 1"/>':'').join('')+xy.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="'+(pts[i].sub?1.7:3)+'" fill="'+(pts[i].sub?'#8a94a6':'#172b56')+'"/><text x="'+x+'" y="'+(y-4)+'" font-size="4" text-anchor="middle">'+(pts[i].sub?'':pts[i].stop)+'</text>').join('')+'</svg></div><p class="map-note">編號：主停靠點；小點：周邊／備選。虛線為站序，非實際道路。</p></div>');blocks.push('<div class="places">'+pts.map((p,i)=>{const q=pts.slice(0,i).reverse().find(x=>!x.sub);let d='<small style="color:#51627d">'+(p.sub?'周邊':'起點')+'</small>';if(q&&!p.sub){const R=6371,la=(p.coords[0]-q.coords[0])*Math.PI/180,lo=(p.coords[1]-q.coords[1])*Math.PI/180,h=Math.sin(la/2)**2+Math.cos(q.coords[0]*Math.PI/180)*Math.cos(p.coords[0]*Math.PI/180)*Math.sin(lo/2)**2,km=2*R*Math.asin(Math.sqrt(h));d='<small style="color:#51627d">距 '+(km<1?Math.round(km*1000)+' m':km.toFixed(1)+' km')+'</small>'}return '<div class="'+(p.sub?'pl-sub':'pl-main')+'"><b>'+(p.stop+(p.sub?'·'+p.sub:''))+'</b><span class="pl-body"><span class="pl-name">'+E(p.name)+'</span>'+d+'</span></div>'}).join('')+'</div>')}else{const cols=4,rows=Math.ceil(a.length/cols),xy=a.map((v,i)=>{const r=Math.floor(i/cols),c=i%cols;return [22+(r%2?cols-1-c:c)*38,rows>1?14+r*(48/Math.max(1,rows-1)):38]});blocks.push('<div class="tilemap"><div class="mapwrap"><svg class="route-diagram" viewBox="0 0 160 76" width="100%" xmlns="http://www.w3.org/2000/svg"><rect width="160" height="76" rx="5" fill="#eaf0ed"/><path d="M'+xy.map(p=>p.join(' ')).join(' L')+'" fill="none" stroke="#53617d" stroke-width="1.1" stroke-dasharray="2 1"/>'+xy.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="4.5" fill="#172b56"/><text x="'+x+'" y="'+(y+1.6)+'" font-size="4.5" fill="#fff" text-anchor="middle">'+(i+1)+'</text>').join('')+'</svg></div><p class="map-note">編號：主停靠點；小點：周邊／備選。虛線為站序，非實際道路。</p></div>');blocks.push('<div class="places">'+a.map((v,i)=>'<div class="pl-main"><b>'+(i+1)+'</b><span class="pl-body"><span class="pl-name">'+E(v.place||v.title)+'</span><small style="color:#51627d">'+(i?'距離未確認':'起點')+'</small></span></div>').join('')+'</div>')};push('DAY '+String(day+1).padStart(2,'0'),'路線',blocks,'','DAY '+String(day+1).padStart(2,'0')+' · '+date(day).slice(5)+'（'+'日一二三四五六'[new Date(date(day)+'T00:00:00').getDay()]+'）'+(alt?'　備案 B':(plans[day]?'　A 主行程':'')))}
groups.push(...deferred);
 const fields=[['packing','天氣、穿搭與行李'],['risk','緊急聯絡與突發備援'],['budget','預算規劃'],['phrase','當地語言小抄'],['links','官方資訊與實用連結']];
 const guideSub={packing:'依天氣準備，不多帶',risk:'先想好備案，現場不慌',budget:'先抓總額，再看明細',phrase:'需要時直接指給對方看',links:'掃 QR 開啟，不用手打網址'};for(const [k,t] of fields)if(guides[k])push('GUIDE',t,guideBlocks(guides[k]));
 push('NOTES','旅途筆記',['<div class="lines">'+('<div></div>'.repeat(13))+'</div>']);for(let k=0;k<3;k++)push('STAMPS','票根與紀念章',['<div class="stampblank"></div>']);
 return groups;
}
async function open(mode,w,data){
 if(!data.readerURL)data.readerURL='https://moose840827.github.io/travel_fragments/reader/?'+String(Math.max(1,Number(data.vol)||1)).padStart(2,'0');
 const {body:b,vol,days,date,palette}=data,ink=/^#[0-9a-f]{6}$/i.test(palette)?palette:(/^#[0-9a-f]{6}$/i.test(b.ink)?b.ink:'#1641a6'),doc=w.document,groups=sections(data);
 const css='*{box-sizing:border-box}body{margin:0;background:#dce5f6;color:#172b56;font:10pt/1.5 -apple-system,BlinkMacSystemFont,"PingFang TC","Noto Sans TC","Microsoft JhengHei UI","Microsoft JhengHei",sans-serif;letter-spacing:0;font-kerning:normal}button,select{font:inherit;padding:7px 12px;border:0;border-radius:8px}nav{display:flex;gap:8px;align-items:center;justify-content:center;background:#172b56;color:white;position:sticky;top:0;z-index:10;padding:10px;flex-wrap:wrap}#pages{padding:16px 0}.pg{width:105mm;height:148mm;background:#fff;position:relative;display:flex;flex-direction:column;padding:8mm 8mm 9mm;overflow:hidden;overflow-wrap:break-word;margin:0 auto 12px;box-shadow:0 4px 15px #172b5633;break-after:page}.pg .label{font-size:8pt;letter-spacing:.12em;font-weight:800;color:'+ink+'}.pg .sub{color:#51627d;font-size:9pt;line-height:1.4;margin:-1.5mm 0 3mm}.dayhead{display:flex;align-items:center;gap:3mm;margin:0 0 3mm;border-bottom:.35mm solid #dce4ef;padding-bottom:2mm}.daynum{background:'+ink+';color:#fff;display:grid;place-items:center;width:12mm;height:12mm;flex:none;font-size:19pt;font-weight:800}.dayhead strong{display:block;font-size:9pt;letter-spacing:.08em;color:'+ink+'}.dayhead span{font-size:8.5pt;color:#51627d}.day-art svg{width:100%;height:100%;display:block}.day-art span{position:absolute;left:0;bottom:0;background:'+ink+';color:#fff;font-size:8pt;font-weight:800;letter-spacing:.12em;padding:1mm 2.5mm}.pg h1{font-size:15pt;line-height:1.2;margin:1.5mm 0 2mm;text-wrap:balance;line-break:strict}.pg p,.item,.index,.toc,.g-li p,.tbl-row span,.qr-card b,.quickrow{text-wrap:pretty;line-break:strict;hanging-punctuation:none}.pg h1,.pg h2,.pg h3{text-wrap:balance;line-break:strict}.pg h2{font-size:12pt}.pg p{margin:1.2mm 0;white-space:pre-wrap}.pg .content{flex:1;min-height:0;overflow:hidden}.pg footer{position:absolute;bottom:5mm;left:11mm;right:7mm;display:flex;justify-content:space-between;font-size:8pt;color:#51627d;border-top:.25mm solid #dce4ef;padding-top:2mm}.pg.verso footer{left:7mm;right:11mm}.item{position:relative;padding:0 0 .6mm 6mm;break-inside:avoid}.item:before{content:"";position:absolute;left:1mm;top:4mm;bottom:0;border-left:.7mm solid #dce4ef}.item:after{content:"";position:absolute;left:0;top:1mm;width:2.5mm;height:2.5mm;border-radius:50%;background:'+ink+'}.item time{font-size:8.5pt;font-weight:800;color:'+ink+'}.item b{display:block;font-size:10pt;line-height:1.4;margin:.25mm 0}.item small{display:block;font-size:8.5pt;color:#51627d}.item p{font-size:8.5pt;line-height:1.3;margin:0;color:#51627d}.continued{margin-left:6mm!important;font-size:9pt}.tag{margin-left:2mm;color:#fff;background:'+ink+';border-radius:1.2mm;padding:.35mm 1.4mm;font-size:8pt;font-weight:700;vertical-align:0}.daysum{display:flex;flex-wrap:wrap;gap:2mm 4mm;border-top:.5mm solid '+ink+';border-bottom:.3mm solid #dce4ef;padding:2mm 0;margin:0 0 3mm;font-size:8.5pt;font-weight:700}.tick{display:inline-block;width:3.2mm;height:3.2mm;border:.4mm solid #51627d;border-radius:.6mm;background:#fff;margin-right:1.8mm;vertical-align:-.6mm;flex:none}.daynote{margin-top:4mm;font-size:8.5pt;color:#51627d}.edgetab{position:absolute;right:0;width:5mm;display:flex;align-items:center;justify-content:center;background:'+ink+';color:#fff;font-size:7pt;font-weight:800;letter-spacing:.1em;writing-mode:vertical-rl;padding:2mm 0;text-align:center}.pg.verso .edgetab{right:auto;left:0}.places small{color:#51627d;font-size:8pt;margin-left:1.5mm;white-space:nowrap}.quickrow{border-bottom:.3mm solid #dce4ef;padding:.9mm 0;font-size:8.5pt;line-height:1.35}.quickrow strong{display:flex;align-items:center;justify-content:space-between;color:'+ink+';font-size:9.5pt;margin-bottom:.4mm}.qpage{font-size:8pt;font-weight:600}.quickrow span{color:#51627d}.places{column-count:2;column-gap:5mm;font-size:8.5pt;line-height:1.42}.places>div{display:grid;grid-template-columns:8mm 1fr;column-gap:2.2mm;break-inside:avoid;margin-bottom:.9mm}.places b{color:'+ink+';font-weight:800;text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}.places .pl-sub b{color:#8a94a6;font-weight:600}.pl-body{min-width:0}.pl-name{font-weight:600;color:#172b56}.places .pl-sub .pl-name{font-weight:500;color:#3d4a63}.index{display:flex;gap:2mm;padding:.7mm 0;border-bottom:.2mm solid #e2e8ee;font-size:9pt}.index b{color:'+ink+'}.lines div{height:8mm;border-bottom:.25mm solid #c2ccdd}.stampblank{height:100%}.toc{display:flex;justify-content:space-between;gap:3mm;border-bottom:.25mm solid #dce4ef;padding:.75mm 0;font-size:8.5pt;font-weight:700}.toc b{color:#51627d;font-weight:400;white-space:nowrap;margin-left:2mm}.toc-note{border-left:1.2mm solid '+ink+';color:'+ink+';font-size:9pt;line-height:1.4;padding:2mm 3mm;margin-top:3mm;border-radius:2mm}.sheet{width:297mm;height:210mm;position:relative;background:#fff;margin:0 auto 12px;box-shadow:0 4px 15px #172b5633;break-after:page}.spread{display:flex;position:absolute;left:43.5mm;top:31mm;width:210mm;height:148mm;outline:.2mm dashed #a2a9b5}.spread .pg{margin:0;box-shadow:none;break-after:auto;flex:none;overflow:visible;isolation:isolate}.spread .pg:before{content:"";position:absolute;z-index:-1;top:-3mm;bottom:-3mm;left:-3mm;right:0;background:inherit}.spread .pg+.pg:before{left:0;right:-3mm}.spread .pg .content{overflow:hidden}.spread .pg+.pg{border-left:.2mm dashed #a2a9b5}.daygroup{display:flex;align-items:center;gap:2.5mm;margin:0 0 2.5mm;font-size:9.5pt;font-weight:800;color:#172b56}.daygroup span{border:.35mm solid '+ink+';color:'+ink+';background:#fff;padding:.5mm 2.2mm;border-radius:1.2mm;letter-spacing:.08em;font-size:9pt}.daygroup:after{content:"";flex:1;border-top:.3mm solid #dce4ef}.bkcard{display:grid;grid-template-columns:17mm 1fr;gap:3mm;border:.3mm solid #dce4ef;border-radius:2mm;padding:2.5mm 3mm;margin-bottom:2mm;break-inside:avoid}.bkd{display:block;font-size:7.5pt;letter-spacing:.08em;color:#51627d;margin-bottom:.6mm}.bktime{font-size:9.5pt;font-weight:800;color:'+ink+';line-height:1.35}.bkbody b{display:block;font-size:10pt;line-height:1.4}.bkbody small{display:block;font-size:8.5pt;color:#51627d;margin-top:.4mm}.bkbody p{font-size:8.5pt;line-height:1.35;margin:.4mm 0 0;color:#51627d}.stay{border:.3mm solid #dce4ef;border-radius:2mm;padding:3mm 4mm;margin-bottom:2.5mm;break-inside:avoid}.stay .d{color:'+ink+';font-weight:800;font-size:9pt}.stay h3{margin:1.5mm 0;font-size:11pt}.stay p{font-size:9pt;line-height:1.4}.stay small{display:block;color:#51627d;font-size:8.5pt}.route-diagram{border-radius:2mm;width:100%;height:32mm;display:block}.tilemap{position:relative}.mapwrap{position:relative}.pg p.map-note{font-size:8pt;color:#51627d;margin:1.2mm 0 1.5mm;white-space:nowrap}.tilemap img{width:100%;height:32mm;object-fit:cover;border-radius:2mm;display:block}.tilemap .attr{position:absolute;right:1mm;bottom:1mm;background:#ffffffcc;font-size:6.5pt;color:#333;padding:.3mm 1mm;border-radius:1mm}.pg h2.g-h{font-size:11.5pt;margin:4mm 0 1.5mm;color:#172b56}.pg h3.g-h{font-size:10pt;margin:3mm 0 1.2mm;color:'+ink+'} .g-p{font-size:9.5pt}.g-li{display:grid;grid-template-columns:4.5mm 1fr;gap:1mm;padding:.55mm 0;line-height:1.5}.g-li .tick{margin:.9mm 0 0}.g-li .dot{width:1.6mm;height:1.6mm;border-radius:50%;background:#51627d;margin:2mm auto 0}.g-li p{margin:0;font-size:9.5pt}.g-quote{border-left:.8mm solid '+ink+';padding:1mm 0 1mm 3mm;margin:2mm 0;font-size:9.5pt}.g-hr{border-top:.25mm solid #dce4ef;margin:3mm 0}.tbl-head,.tbl-row{display:grid;gap:3mm;padding:1.2mm 0;border-bottom:.2mm solid #e2e8ee;font-size:9pt;line-height:1.5;break-inside:avoid;font-variant-numeric:tabular-nums}.tbl-head span,.tbl-row span{min-width:0;overflow-wrap:break-word}.tbl-head{font-weight:800;color:'+ink+';border-bottom:.45mm solid '+ink+';font-size:8.5pt;letter-spacing:.06em}.tbl-row span:first-child{font-weight:700}.qr-card{display:grid;grid-template-columns:19mm 1fr;gap:3mm;align-items:center;padding:2mm 0;border-bottom:.2mm solid #e2e8ee;break-inside:avoid}.qr-card svg{width:19mm;height:19mm;border:.2mm solid #e2e8ee}.qr-card b{display:block;font-size:9.5pt;line-height:1.35}.qr-card small{display:block;font-size:8pt;color:#51627d;margin-top:.8mm}.pg h1 .cont{white-space:nowrap}.pg{padding:8mm 7mm 15mm 11mm}.pg.verso{padding:8mm 11mm 15mm 7mm}.pg.recto{padding:8mm 7mm 15mm 11mm}.pg.verso footer{flex-direction:row-reverse}.pg.cover{padding:0!important;background:#fff;overflow:hidden;isolation:isolate}.tf-print-cover{position:absolute;inset:0;width:100%;height:100%;display:block;z-index:1;overflow:hidden}.spread .pg.cover{overflow:visible;border-left:0}.spread .pg.cover:after{content:"";position:absolute;top:-3mm;bottom:-3mm;width:3.25mm;background:var(--cover-ink);z-index:0}.spread .pg.cover.front:after{left:0}.spread .pg.cover.back:after{right:0}.marks{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.spread .pg>*{transform:translateX(var(--creep,0mm))}.spread .pg.cover>*{transform:none}.spread .pg.recto .edgetab{right:-3mm;width:8mm;padding-right:3mm}.spread .pg.verso .edgetab{left:-3mm;width:8mm;padding-left:3mm}@media screen and (max-width:440px){.pg{transform-origin:top center}#pages{overflow:auto}.sheet{margin-left:0}}@page{size:'+(mode==='print'?'A4 landscape':'105mm 148mm')+';margin:0}@media print{*{-webkit-print-color-adjust:exact;print-color-adjust:exact}body{background:#fff}nav{display:none!important}#pages{padding:0}.pg,.sheet{margin:0;box-shadow:none}.pg,.spread .pg{display:flex!important}.sheet{display:block!important}.sheet{height:209.8mm}.pg:last-child,.sheet:last-child{break-after:auto}}';
 doc.open();const favVol=String(Math.max(1,parseInt(vol)||1)).padStart(2,'0'),favSvg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="14" fill="'+ink+'"/><text x="32" y="33" font-family="Arial,Helvetica,sans-serif" font-size="'+(favVol.length<=2?34:favVol.length===3?26:20)+'" font-weight="800" fill="#ffffff" stroke="rgba(0,0,0,0.18)" stroke-width="1" paint-order="stroke" text-anchor="middle" dominant-baseline="central">'+favVol+'</text></svg>';
 doc.write('<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="'+ink+'"><link rel="icon" href="data:image/svg+xml,'+encodeURIComponent(favSvg)+'"><title>'+E(b.name)+' · 旅行手冊</title><style>'+css+'</style><nav id="bar"><button id="prev">上一頁</button><select id="jump" aria-label="頁碼"></select><button id="next">下一頁</button><button onclick="print()">列印／另存 PDF</button><span id="creepnote" style="flex-basis:100%;text-align:center;font-size:12px;opacity:.85"></span></nav><main id="pages"></main></html>');doc.close();if(doc.fonts?.ready)await doc.fonts.ready;if(data.body?.customCover){try{const image=new w.Image();image.src=data.body.customCover;await image.decode()}catch{}}
 const holder=doc.getElementById('pages'),pages=[],toc=[],make=(label,title,cls='',sub='',sec='',kicker='')=>{let el=doc.createElement('article');el.className='pg '+cls;el.dataset.sec=sec;const dm2=String(label).match(/^DAY (\d+)$/);el.innerHTML=(dm2?'<div class="edgetab" style="top:'+(16+(+dm2[1]-1)*13)+'mm">DAY '+dm2[1]+'</div>':'')+'<div class="label">'+E(kicker||label)+'</div>'+'<h1>'+E(title).replace(/(.{2})（續）$/,'<span class="cont">$1（續）</span>')+'</h1>'+(sub?'<div class="sub">'+E(sub)+'</div>':'')+'<div class="content"></div><footer><span>TRAVEL FRAGMENTS · '+E(vol)+'</span><span></span></footer>';holder.appendChild(el);pages.push(el);return el};
 function cover(back=false){let el=make('', '', 'cover '+(back?'back':'front'));el.innerHTML=TFBookCover.markup(data,back);el.style.setProperty('--cover-ink',ink);return el}
 cover();let contents=make('CONTENTS','目錄','','','toc');
 // Build content pages using actual layout height (fonts loaded); long paragraphs split before placement.
 const append=(page,html)=>{const c=page.querySelector('.content');let tmp=doc.createElement('div');tmp.innerHTML=html;c.appendChild(tmp);return {tmp,overflow:c.scrollHeight>c.clientHeight+1}};
 const dayRanges={};
 const isHead=h=>/class="(g-h|tbl-head|daygroup)"/.test(h);
 const usedH=pg=>{const c=pg.querySelector('.content');let u=0;[...c.children].forEach(ch=>{u=Math.max(u,ch.getBoundingClientRect().bottom-c.getBoundingClientRect().top)});return c.clientHeight?u/c.clientHeight:0};
 let gi=0;for(const g of groups){const gid=g.key==='STAMPS'?'stamps':'g'+(++gi);let page=make(g.key,g.title,'',g.sub,gid,g.kicker||''),start=pages.length;const dm=g.key.match(/^DAY (\d+)/);if(dm&&!dayRanges[+dm[1]-1])dayRanges[+dm[1]-1]=start;const gpages=[page];
  const newPage=()=>{page=make(g.key,g.title+'（續）','','',gid,g.kicker||'');gpages.push(page);return page};
  for(let bi=0;bi<g.blocks.length;bi++){const html=g.blocks[bi];
   // Keep headings / table heads with the following block: never strand a title at page foot.
   if(isHead(html)&&bi+1<g.blocks.length&&page.querySelector('.content').children.length){
     const x1=append(page,html),x2=append(page,g.blocks[bi+1]);
     if(x2.overflow){x1.tmp.remove();x2.tmp.remove();newPage();append(page,html);continue}
     x2.tmp.remove();continue}
   let x=append(page,html);if(x.overflow&&page.querySelector('.content').children.length>1){x.tmp.remove();newPage();x=append(page,html)}
   if(x.overflow&&html.includes('class="places"')){x.tmp.remove();const rows=html.replace(/^<div class="places">/,'').replace(/<\/div>$/,'').split(/(?=<div><b>)/).filter(Boolean);let cont=null;for(const r of rows){if(!cont)cont=append(page,'<div class="places"></div>').tmp.firstChild;cont.insertAdjacentHTML('beforeend',r);const c=page.querySelector('.content');if(c.scrollHeight>c.clientHeight+1&&cont.children.length>1){cont.lastElementChild.remove();newPage();cont=append(page,'<div class="places">'+r+'</div>').tmp.firstChild}}}
   else if(x.overflow){x.tmp.style.fontSize='8pt';x.tmp.style.lineHeight='1.2';if(x.tmp.parentElement.scrollHeight>x.tmp.parentElement.clientHeight+1){x.tmp.remove();const plain=doc.createElement('div');plain.innerHTML=html;const text=plain.textContent||'';for(const part of chunks(text,100)){let y=append(page,'<p>'+E(part)+'</p>');if(y.overflow){y.tmp.remove();newPage();append(page,'<p>'+E(part)+'</p>')}}}}}
  // Widow-page rebalance: a continuation page holding only a line or two pulls
  // trailing blocks from the previous page so neither page looks stranded.
  while(gpages.length>1){const last=gpages[gpages.length-1],prev=gpages[gpages.length-2];
   if(usedH(last)>=.30)break;
   const pc=prev.querySelector('.content'),lc=last.querySelector('.content');
   if(pc.children.length<3)break;
   const move=pc.lastElementChild;if(move.querySelector('.places'))break;lc.insertBefore(move,lc.firstChild);
   if(usedH(prev)<.35){pc.appendChild(move);break}}
  toc.push({title:(g.kicker?g.kicker+'　':'')+g.title,start,end:pages.length})}
 // Merge a near-empty group page (e.g. one leftover line) into the previous page.
 for(let pi=pages.length-1;pi>2;pi--){const pg=pages[pi],prev=pages[pi-1];if(pg.classList.contains('cover'))continue;const t=pg.querySelector('h1')?.textContent||'';if(/旅途筆記|票根|目錄/.test(t))continue;
  if(usedH(pg)<.20&&usedH(prev)+usedH(pg)<.92){const pc=prev.querySelector('.content'),cc=pg.querySelector('.content');
   const h=doc.createElement('div');h.innerHTML='<h2 class="g-h">'+E(t.replace(/（續）$/,''))+'</h2>';pc.appendChild(h);
   [...cc.children].forEach(ch=>pc.appendChild(ch));pg.remove();pages.splice(pi,1);
   toc.forEach(e=>{if(e.start>pi+1)e.start--;if(e.end>pi+1)e.end--;else if(e.end===pi+1)e.end=pi});
   Object.keys(dayRanges).forEach(k=>{if(dayRanges[k]>pi+1)dayRanges[k]--})}
  else if(usedH(pg)<.20){const pc=prev.querySelector('.content'),cc=pg.querySelector('.content');
   // Previous page is full: pull its last block(s) forward and retitle, so the
   // sparse page carries real content instead of one stranded line.
   const pt=prev.querySelector('h1')?.textContent||'';
   const h=doc.createElement('div');h.innerHTML='<h2 class="g-h">'+E(t.replace(/（續）$/,''))+'</h2>';cc.insertBefore(h,cc.firstChild);
   while(usedH(pg)<.34&&pc.children.length>2){cc.insertBefore(pc.lastElementChild,cc.firstChild)}
   const h1=pg.querySelector('h1');if(h1&&pt)h1.textContent=pt.replace(/（續）$/,'')+'（續）';pg.dataset.sec=prev.dataset.sec||pg.dataset.sec;
   toc.forEach(e=>{if(e.end===pi)e.end=pi+1})}}
 // Embed real OSM tiles at generation time so the booklet map works offline/in print.
 async function hydrateMaps(){const els=[...holder.querySelectorAll('.tilemap')];const cache={};
  const merc=lat=>Math.log(Math.tan(Math.PI/4+lat*Math.PI/360));
  await Promise.all(els.map(async el=>{try{const pts=JSON.parse(el.dataset.pts);if(!pts.length)return;
   const W=660,H=348,lats=pts.map(p=>p[0]),lons=pts.map(p=>p[1]);
   let z=15;for(;z>5;z--){const wp=256*2**z;if((Math.max(...lons)-Math.min(...lons))/360*wp<W*.82&&(merc(Math.max(...lats))-merc(Math.min(...lats)))/(2*Math.PI)*wp<H*.8)break}
   const wp=256*2**z,cx=(Math.min(...lons)+Math.max(...lons))/2,cy=(merc(Math.min(...lats))+merc(Math.max(...lats)))/2;
   const px=lon=>(lon+180)/360*wp,py=lat=>(1-merc(lat)/Math.PI)/2*wp;
   const ox=px(cx)-W/2,oy=(1-cy/Math.PI)/2*wp-H/2;
   const cv=doc.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');g.fillStyle='#e8edf2';g.fillRect(0,0,W,H);
   const jobs=[];let drawn=0;const fetchTile=globalThis.fetch.bind(globalThis),bitmap=globalThis.createImageBitmap.bind(globalThis);for(let tx=Math.floor(ox/256);tx<=Math.floor((ox+W)/256);tx++)for(let ty=Math.floor(oy/256);ty<=Math.floor((oy+H)/256);ty++){
     const key=z+'/'+tx+'/'+ty;if(!cache[key])cache[key]=Promise.race([fetchTile('https://tile.openstreetmap.de/'+key+'.png').then(r=>r.ok?r.blob():null).catch(()=>null),new Promise(r=>setTimeout(()=>r(null),6000))]);
     jobs.push(cache[key].then(async bl=>{if(!bl)return;const bmp=await bitmap(bl);g.drawImage(bmp,tx*256-ox,ty*256-oy);drawn++}))}
   await Promise.all(jobs);if(!drawn)return;
   const mains=pts.filter(p=>!p[3]);g.strokeStyle='#172b56';g.lineWidth=3;g.setLineDash([8,6]);g.beginPath();
   mains.forEach((p,i)=>{const x=px(p[1])-ox,y=py(p[0])-oy;i?g.lineTo(x,y):g.moveTo(x,y)});g.stroke();g.setLineDash([]);
   pts.forEach(p=>{const x=px(p[1])-ox,y=py(p[0])-oy;g.beginPath();g.arc(x,y,p[3]?6:13,0,7);g.fillStyle=p[3]?'#8a94a6':'#172b56';g.fill();g.lineWidth=2.5;g.strokeStyle='#fff';g.stroke();
     if(!p[3]){g.fillStyle='#fff';g.font='bold 15px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(String(p[2]),x,y+1)}});
   (el.querySelector('.mapwrap')||el).innerHTML='<img alt="當日路線地圖" src="'+cv.toDataURL('image/jpeg',.85)+'"><span class="attr">© OpenStreetMap contributors</span>';
  }catch(e){/* keep fallback diagram + station list with distances */}}))}
 await hydrateMaps();
 // TOC can span more than one page; compute offsets before numbering.
 const firstToc=contents.querySelector('.content');let tocPages=[contents],cur=contents;for(const entry of toc){let x=append(cur,'<div class="toc"><span>'+E(entry.title)+'</span><b data-start="'+entry.start+'" data-end="'+entry.end+'"></b></div>');if(x.overflow&&cur.querySelector('.content').children.length>1){x.tmp.remove();cur=make('CONTENTS','目錄（續）','','','toc');tocPages.push(cur);append(cur,'<div class="toc"><span>'+E(entry.title)+'</span><b data-start="'+entry.start+'" data-end="'+entry.end+'"></b></div>')}}
 const moved=tocPages.slice(1);for(const el of moved){pages.splice(pages.indexOf(el),1)}pages.splice(2,0,...moved);pages.forEach(p=>holder.appendChild(p));
 for(const el of tocPages)el.querySelectorAll('[data-start]').forEach(x=>{let start=+x.dataset.start+moved.length,end=+x.dataset.end+moved.length;end=Math.max(start,end);x.textContent=start===end?String(start):start+'–'+end});
 while((pages.length+1)%4)make('STAMPS','票根與紀念章','','','stamps').querySelector('.content').innerHTML='<div class="stampblank"></div>';cover(true);
 {const bySec={};pages.forEach(pg=>{const sec=pg.dataset.sec;if(sec)(bySec[sec]=bySec[sec]||[]).push(pg)});Object.values(bySec).forEach(list=>{if(list.length<2)return;list.forEach((pg,i)=>{const h1=pg.querySelector('h1');if(!h1)return;const base=h1.textContent.replace(/（續）$/,'');h1.innerHTML=E(base.slice(0,-2))+'<span class="cont">'+E(base.slice(-2)+'（'+(i+1)+'/'+list.length+'）')+'</span>'})})}
 holder.querySelectorAll('[data-qday]').forEach(el=>{const d=+el.dataset.qday,st=dayRanges[d];if(st)el.textContent='P.'+(st+moved.length)});pages.forEach((p,i)=>{p.classList.add((i+1)%2?'recto':'verso');let f=p.querySelector('footer span:last-child');if(f)f.textContent=i+1+' / '+pages.length});
 const sheets=pages.length/4,maxCreep=creepMM(sheets-1),note=doc.getElementById('creepnote');if(note)note.textContent='騎馬釘爬移補償：以 80gsm 紙厚 '+PAPER_MM.toFixed(2)+'mm 計，共 '+sheets+' 張紙，越靠中間的紙內容越往書脊內移，最大 '+maxCreep+'mm；裝訂後以封面尺寸為準齊書口裁切，頁碼、QR 與插圖都在安全邊距內，不會被裁掉。';
 if(mode==='print'){holder.innerHTML='';let sheetIdx=0;for(const sp of spreads(pages.length)){const creep=creepMM(Math.floor(sheetIdx++/2));let sheet=doc.createElement('section');sheet.className='sheet';sheet.innerHTML='<div class="spread"></div><svg class="marks" viewBox="0 0 297 210"><g stroke="#555" stroke-width=".2" fill="none"><path d="M35.5 31h5M43.5 23v5M256.5 31h5M253.5 23v5M35.5 179h5M43.5 182v5M256.5 179h5M253.5 182v5M148.5 23v5M148.5 182v5"/></g></svg>';const lp=pages[sp[0]-1],rp=pages[sp[1]-1];lp.style.setProperty('--creep',creep+'mm');rp.style.setProperty('--creep',(-creep)+'mm');lp.dataset.creep=rp.dataset.creep=creep;sheet.querySelector('.spread').append(lp,rp);holder.appendChild(sheet)}}
 let nodes=[...holder.children],i=0,bar=doc.getElementById('bar'),select=doc.getElementById('jump');select.innerHTML=nodes.map((_,n)=>'<option value="'+n+'">'+(mode==='print'?'拼版面 ':'第 ')+(n+1)+' / '+nodes.length+'</option>').join('');function show(){nodes.forEach((p,n)=>p.style.display=n===i?(mode==='print'?'block':'flex'):'none');select.value=i;doc.getElementById('prev').disabled=i===0;doc.getElementById('next').disabled=i===nodes.length-1;w.scrollTo(0,0)};select.onchange=()=>{i=+select.value;show()};doc.getElementById('prev').onclick=()=>{i=Math.max(0,i-1);show()};doc.getElementById('next').onclick=()=>{i=Math.min(nodes.length-1,i+1);show()};show();
}
window.TFBooklet={open,sections,spreads,creepMM,PAPER_MM};
})();
