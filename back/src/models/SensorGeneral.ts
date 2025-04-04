import { Table, Column, Model, DataType } from 'sequelize-typescript';

@Table({ tableName: 'sensor_general' })
class SensorGeneral extends Model {
  @Column(DataType.FLOAT)
  declare temperatura: number;

  @Column(DataType.FLOAT)
  declare humedad: number;

  @Column(DataType.FLOAT)
  declare lluvia: number;

  @Column(DataType.FLOAT)
  declare sol: number;

  @Column(DataType.DATE)
  declare fecha: Date;
}

export default SensorGeneral;
